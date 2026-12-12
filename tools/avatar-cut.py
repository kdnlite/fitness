#!/usr/bin/env python3
"""Cut the navy studio background out of the body-journey renders (keeps the character, adds alpha).
usage: avatar-cut.py <in-dir with kdn-av-b-<g>-<stage>-<view>.webp> -> assets/avatar/b-<g>-<stage>-<view>.webp"""
import sys, os, glob, re, numpy as np, cv2
from PIL import Image
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for f in sorted(glob.glob(os.path.join(sys.argv[1], 'kdn-av-b-*.webp'))):
    name = re.sub(r'^kdn-av-', '', os.path.basename(f))
    im = np.array(Image.open(f).convert('RGB')).astype(np.int16)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    bg = (((b - r) > 14) & ((b - g) > 4)).astype(np.uint8)
    n, lab = cv2.connectedComponents(bg, connectivity=4)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    m = np.isin(lab, list(border)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    a = cv2.GaussianBlur((1 - m).astype(np.float32), (5, 5), 0)
    out = Image.fromarray(np.dstack([im.astype(np.uint8), (a * 255).astype(np.uint8)]), 'RGBA').resize((640, 960), Image.LANCZOS)
    out.save(os.path.join(root, 'assets', 'avatar', name), 'WEBP', quality=84, method=6)
    print(name)
