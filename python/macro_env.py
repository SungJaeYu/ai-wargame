"""Macro-action environment: each turn the agent picks one of a few operational
postures (rule-AI parameter presets) instead of issuing per-unit orders.

This keeps the action space tiny (Discrete(len(PRESETS))) so a policy can learn
*when* to attack, dig in, mobilise or build air power, while the rule AI turns
the chosen posture into concrete orders.

    env = MacroEnv(side="B", opponent="ruleA")
    x = env.reset(seed=3)            # numpy feature vector
    x, r, done, info = env.step(2)   # posture index

If gymnasium is installed, GymMacroEnv wraps it as a gymnasium.Env.
"""
import json
import os
import subprocess

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# (name, base style, parameter overrides) - keys are rule AI parameters (PDEF in js/engine.js)
PRESETS = [
    ("공세 기본", "A", {}),
    ("방어 기본", "D", {}),
    ("기동 돌파", "A", {"adv": 2.2, "atkM": 2.0, "focus": 1.6, "focusF": 6}),
    ("진지 고수", "D", {"fortThr": 2, "digStay": 5, "terr": 16}),
    ("항공 우세", "A", {"ftrX": 3, "ftrCap": 9, "airIdle": 2, "nEww": 2}),
    ("화력 집중", "A", {"nSpg": 4, "nMlrs": 4, "nMsl": 5}),
    ("총동원", "D", {"mobLo": 30, "mobHi": 80, "mobSup": 30}),
    ("긴축", "D", {"maxBuy": 1, "reserve": 20, "fill": 90}),
]

DOM = {}  # unit kind -> domain letter, filled from the server's unit table on first use
AIR = {"ftr", "ftrH", "ftrS", "eww", "hel", "uav", "aew", "tnk", "trn", "bmb", "lm"}
NAVY = {"ddg", "ffg", "ssk", "usv", "lst"}
N_FEAT = 22


def features(obs, foe_obs_vp=None):
    """Fixed-length float vector from a side's observation dict."""
    e = obs["eco"]
    own = obs["own"]
    enemy = obs["enemy"]
    s = obs["side"]
    foe = "R" if s == "B" else "B"
    g = sum(1 for u in own if u["k"] not in AIR and u["k"] not in NAVY)
    a = sum(1 for u in own if u["k"] in AIR)
    n = sum(1 for u in own if u["k"] in NAVY)
    hp = sum(u["hp"] for u in own) / max(1, sum(u["maxHp"] for u in own))
    eg = sum(1 for x in enemy if not x["air"])
    ea = sum(1 for x in enemy if x["air"])
    cities = obs["cities"]
    co = sum(1 for c in cities if c["owner"] == s)
    cf = sum(1 for c in cities if c["owner"] == foe)
    dig = sum(1 for u in own if u.get("dig"))
    mu = e.get("munitions", {})
    mu_tot = sum(mu.values()) if mu else 0
    vp = obs["vp"]
    f = [
        obs["turn"] / obs["maxTurn"],
        e["money"] / 100,
        e["income"] / 30,
        e["oil"] / 100,
        e["powerRatio"],
        e["support"] / 100,
        e["intl"] / 100,
        e["priceMult"] - 1,
        e["manpower"] / 50,
        e["mobilization"] / 2,
        (vp[s] - vp[foe]) / 100,
        g / 30, a / 15, n / 8, hp,
        eg / 30, ea / 15,
        co / 10, cf / 10,
        dig / 20,
        mu_tot / 200,
        1.0,  # bias
    ]
    return np.asarray(f, dtype=np.float32)


class MacroEnv:
    def __init__(self, side="B", opponent="ruleA", presets=PRESETS):
        self.side = side
        self.foe = "R" if side == "B" else "B"
        self.opponent = opponent
        self.presets = presets
        self.p = subprocess.Popen(
            ["node", os.path.join(ROOT, "tools", "env-server.js")],
            stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1,
        )
        self.obs = None

    def _call(self, **msg):
        self.p.stdin.write(json.dumps(msg) + "\n")
        self.p.stdin.flush()
        r = json.loads(self.p.stdout.readline())
        if isinstance(r, dict) and "error" in r:
            raise RuntimeError(r["error"])
        return r

    @property
    def n_actions(self):
        return len(self.presets)

    def reset(self, seed=1):
        self.obs = self._call(cmd="reset", seed=seed)["obs"][self.side]
        return features(self.obs)

    def step(self, action):
        _, base, over = self.presets[int(action)]
        mine = self._call(cmd="planp", base=base, over=over, side=self.side)
        foe = self._call(cmd="plan", agent=self.opponent, side=self.foe)
        r = self._call(cmd="step", orders={self.side: mine, self.foe: foe})
        self.obs = r["obs"][self.side]
        return features(self.obs), r["reward"][self.side], r["done"], r["info"]

    def summary(self):
        return self._call(cmd="summary")

    def close(self):
        try:
            self.p.stdin.close()
            self.p.terminate()
            self.p.wait(timeout=5)
        except Exception:
            pass


try:
    import gymnasium as gym

    class GymMacroEnv(gym.Env):
        """gymnasium wrapper: Discrete(len(PRESETS)) actions, Box(N_FEAT) observations."""

        metadata = {"render_modes": []}

        def __init__(self, side="B", opponent="ruleA"):
            self.env = MacroEnv(side, opponent)
            self.action_space = gym.spaces.Discrete(self.env.n_actions)
            self.observation_space = gym.spaces.Box(-10.0, 10.0, (N_FEAT,), np.float32)

        def reset(self, seed=None, options=None):
            super().reset(seed=seed)
            sd = int(self.np_random.integers(1, 99999)) if seed is None else int(seed)
            return self.env.reset(sd), {}

        def step(self, action):
            x, r, done, info = self.env.step(action)
            winner = (info.get("over") or {}).get("w")
            return x, float(r), bool(done), False, {"winner": winner}

        def close(self):
            self.env.close()
except ImportError:  # gymnasium is optional
    GymMacroEnv = None
