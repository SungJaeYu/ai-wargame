"""Numpy-only REINFORCE baseline on MacroEnv (no torch needed).

Linear softmax policy over operational postures, trained against a fixed
opponent on random maps. Episodes run in parallel worker processes.

    python python/train_reinforce.py --iters 20 --batch 12 --workers 4
    python python/train_reinforce.py --eval python/policy.npz --games 12

Compare with the fixed-preset baselines printed by --baselines.
"""
import argparse
import multiprocessing as mp
import os
import random
import time

import numpy as np

from macro_env import N_FEAT, PRESETS, MacroEnv

HERE = os.path.dirname(os.path.abspath(__file__))
_env = None


def _get_env(side, opp):
    global _env
    if _env is None or _env.side != side or _env.opponent != opp:
        if _env is not None:
            _env.close()
        _env = MacroEnv(side, opp)
    return _env


def softmax(z):
    z = z - z.max()
    e = np.exp(z)
    return e / e.sum()


def run_episode(args):
    """Play one game. policy: weight matrix, or int for a fixed preset. Returns trajectory."""
    W, seed, side, opp, greedy, hold = args
    env = _get_env(side, opp)
    rng = np.random.default_rng(seed)
    x = env.reset(seed)
    xs, acts, rews = [], [], []
    done, t = False, 0
    while not done:
        if t % hold == 0:  # a posture is kept for `hold` turns; only these turns are decisions
            if isinstance(W, int):
                a = W
            else:
                p = softmax(x @ W)
                a = int(p.argmax()) if greedy else int(rng.choice(len(p), p=p))
            xs.append(x)
            acts.append(a)
            rews.append(0.0)
        x, r, done, info = env.step(a)
        rews[-1] += r
        t += 1
    w = (info.get("over") or {}).get("w")
    return {"x": np.array(xs), "a": np.array(acts), "r": np.array(rews, dtype=np.float32),
            "win": 1.0 if w == side else 0.5 if w == "D" else 0.0}


def returns(r, gamma):
    g, out = 0.0, np.zeros_like(r)
    for t in range(len(r) - 1, -1, -1):
        g = r[t] + gamma * g
        out[t] = g
    return out


def play_many(pool, W, seeds, side, opp, greedy=False, hold=5):
    return pool.map(run_episode, [(W, s, side, opp, greedy, hold) for s in seeds])


def train(a):
    nA = len(PRESETS)
    W = np.zeros((N_FEAT, nA), dtype=np.float64)
    rng = random.Random(a.seed)
    with mp.Pool(a.workers) as pool:
        for it in range(1, a.iters + 1):
            t0 = time.time()
            seeds = [rng.randint(1, 99999) for _ in range(a.batch)]
            eps = play_many(pool, W, seeds, a.side, a.opp, hold=a.hold)
            G = [returns(e["r"], a.gamma) for e in eps]
            mean_g = float(np.mean([g[0] for g in G]))
            # per-decision baseline (batch mean of returns at the same decision index), advantages normalised
            L = max(len(g) for g in G)
            bt = np.array([np.mean([g[t] for g in G if len(g) > t]) for t in range(L)])
            adv = [g - bt[:len(g)] for g in G]
            sd = float(np.std(np.concatenate(adv))) + 1e-6
            grad = np.zeros_like(W)
            n = 0
            for e, ad in zip(eps, adv):
                for x, act, A in zip(e["x"], e["a"], ad):
                    p = softmax(x @ W)
                    d = -p
                    d[act] += 1.0
                    grad += np.outer(x, d) * (A / sd)
                    if a.ent:  # entropy bonus keeps the policy from collapsing on a lucky posture
                        lp = np.log(p + 1e-9)
                        grad += a.ent * np.outer(x, -p * (lp + (-(p * lp).sum())))
                    n += 1
            W += a.lr * grad / max(1, n)
            wr = np.mean([e["win"] for e in eps])
            use = np.bincount(np.concatenate([e["a"] for e in eps]), minlength=nA) / max(1, n)
            top = ", ".join(f"{PRESETS[i][0]} {use[i]:.0%}" for i in np.argsort(-use)[:3])
            print(f"iter {it:3d} | win {wr:.2f} | return {mean_g:+.3f} | {time.time()-t0:5.1f}s | {top}", flush=True)
            np.savez(a.out, W=W, presets=np.array([p[0] for p in PRESETS]))
    print("saved", a.out)


def evaluate(a):
    W = np.load(a.eval)["W"]
    seeds = list(range(9001, 9001 + a.games))
    with mp.Pool(a.workers) as pool:
        eps = play_many(pool, W, seeds, a.side, a.opp, greedy=True, hold=a.hold)
    print(f"policy (greedy) vs {a.opp}: win {np.mean([e['win'] for e in eps]):.2f} over {a.games} games")


def baselines(a):
    seeds = list(range(9001, 9001 + a.games))
    with mp.Pool(a.workers) as pool:
        for i, (name, _, _) in enumerate(PRESETS):
            eps = play_many(pool, i, seeds, a.side, a.opp)
            print(f"fixed '{name}' vs {a.opp}: win {np.mean([e['win'] for e in eps]):.2f}", flush=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--iters", type=int, default=20)
    ap.add_argument("--batch", type=int, default=12)
    ap.add_argument("--workers", type=int, default=max(1, (os.cpu_count() or 2) - 1))
    ap.add_argument("--lr", type=float, default=0.3)
    ap.add_argument("--ent", type=float, default=0.3, help="entropy bonus weight")
    ap.add_argument("--hold", type=int, default=5, help="turns each chosen posture is kept")
    ap.add_argument("--gamma", type=float, default=0.98)
    ap.add_argument("--side", default="B")
    ap.add_argument("--opp", default="ruleA")
    ap.add_argument("--seed", type=int, default=0)
    ap.add_argument("--out", default=os.path.join(HERE, "policy.npz"))
    ap.add_argument("--eval", default=None)
    ap.add_argument("--games", type=int, default=12)
    ap.add_argument("--baselines", action="store_true")
    a = ap.parse_args()
    if a.baselines:
        baselines(a)
    elif a.eval:
        evaluate(a)
    else:
        train(a)
