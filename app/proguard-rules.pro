# Rules for shrinking the release build. The libraries bring their own rules, so this only needs to
# cover LiftTrail itself.

# Keep class and member names as they are. Nothing is secret in a free app, and readable names make
# crash reports from users easy to follow.
-dontobfuscate
