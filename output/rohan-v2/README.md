# Rohan v2 — 2D character asset pack

Created with the built-in image_gen tool for this lesson.

## Contents
12 transparent images, each supplied as PNG and WebP:
- Full character design reference.
- Three heads: friendly, happy and oops.
- Torso and navy shorts.
- Upper arm with sleeve, and separate forearm.
- Gripping hand and open waving hand.
- Upper leg, lower leg and sneaker.

See preview.png, manifest.json and prompts.json.

## Preparing the animation rig
These assets use a new articulated structure. They are not replacements for the old six-part rig's filenames or fixed boxes.
- The three heads share one crop, scale and canvas alignment for expression changes.
- The upper arm includes the shirt sleeve; the torso has no fixed sleeves.
- Link upper arm -> forearm -> hand to create elbow and wrist motion.
- Link upper leg -> lower leg -> shoe to create knee and ankle motion.
- Place upper-leg roots behind the shorts.
- Reuse the limb artwork for the far side with suitable ordering and a small shade adjustment if required.
- Fit pivots and overlap in the new rig before installing it in the lesson. The manifest records each export's content box and transformation.

This pack contains illustrated assets, not a finished animation sequence. The existing lesson and its maths have not been modified by this asset-generation step.
