# KDN 3D body

The Body journey character (Pro+) is a real 3D body, drawn on the phone with three.js.

- `make_body3d.py` makes `assets/body3d/` from Anny (NAVER Labs, Apache-2.0 code; body shapes from MakeHuman, CC0).
  The body for any weight and height is a mix of 9 measured Anny bodies (weight x muscle grid) plus a height shape.
  The app finds the mix whose own volume x 1000 kg/m3 equals the weight in kg, at the person's exact height.
- `three-entry.js` lists the parts of three.js the app uses. Rebuild `assets/vendor/three-kdn.min.js` with
  `npm i three@0.187.0 esbuild && npx esbuild three-entry.js --bundle --minify --format=esm --outfile=three-kdn.min.js`.
- `src/js/49c-body3d.js` reads the files, shapes the body, draws it and turns it under the finger.
- `src/js/49d-body-photo.js` makes a character from 4 photos: finds the body in each photo (MediaPipe pose 1.5.0, files in /mp,
  served from kdnfitness.com and left out of the phone app; the photos never leave the phone), picks the body shape whose outline matches
  the photos at the person's own weight and height, then paints the photos onto that 3D body.
