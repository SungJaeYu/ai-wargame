"""Gym-style wrapper around tools/env-server.js (Node >= 18 required).

    env = WargameEnv(side="B", opponent="ruleA")
    obs, legal = env.reset(seed=1)
    done = False
    while not done:
        orders = my_policy(obs, legal)          # dict: {unitId: {"mv": hex} | {"at": {"e","k"}} | ...}
        obs, legal, reward, done, info = env.step(orders)
"""
import json
import os
import random
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class WargameEnv:
    def __init__(self, side="B", opponent="ruleA"):
        self.side = side
        self.foe = "R" if side == "B" else "B"
        self.opponent = opponent
        self.p = subprocess.Popen(
            ["node", os.path.join(ROOT, "tools", "env-server.js")],
            stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1,
        )

    def _call(self, **msg):
        self.p.stdin.write(json.dumps(msg) + "\n")
        self.p.stdin.flush()
        r = json.loads(self.p.stdout.readline())
        if isinstance(r, dict) and "error" in r:
            raise RuntimeError(r["error"])
        return r

    def reset(self, seed=1):
        obs = self._call(cmd="reset", seed=seed)["obs"][self.side]
        return obs, self._call(cmd="legal", side=self.side)

    def step(self, orders):
        foe_orders = self._call(cmd="plan", agent=self.opponent, side=self.foe)
        r = self._call(cmd="step", orders={self.side: orders, self.foe: foe_orders})
        legal = None if r["done"] else self._call(cmd="legal", side=self.side)
        return r["obs"][self.side], legal, r["reward"][self.side], r["done"], r["info"]

    def summary(self):
        return self._call(cmd="summary")

    def close(self):
        self.p.terminate()


def random_policy(obs, legal):
    o = {}
    for u in legal["units"]:
        if u["attacks"]:
            a = random.choice(u["attacks"])
            o[u["id"]] = {"at": {"e": a["t"], "k": a["kind"]}}
        elif u["moves"] and random.random() < 0.6:
            o[u["id"]] = {"mv": random.choice(u["moves"])}
    return o


if __name__ == "__main__":
    env = WargameEnv("B", "ruleA")
    obs, legal = env.reset(seed=7)
    total, done = 0.0, False
    while not done:
        obs, legal, rw, done, info = env.step(random_policy(obs, legal))
        total += rw
    s = env.summary()
    print(f"turns={s['turns']} winner={s['winner']} how={s['how']} return={total:.2f}")
    env.close()
