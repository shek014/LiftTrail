package io.github.shek014.lifttrail.data

import android.content.res.AssetManager

/**
 * Finds the exercise animations bundled with the app: line drawings of a figure doing each
 * exercise, made for LiftTrail by tools/figures.
 */
class ExerciseMedia(private val assets: AssetManager) {
    private val animated by lazy {
        assets.list(Folder).orEmpty()
            .filter { it.endsWith(Extension) }
            .map { it.removeSuffix(Extension) }
            .toSet()
    }

    /** The address of the exercise's animation, or null if it doesn't have one. */
    fun animationUri(exerciseId: String): String? =
        if (exerciseId in animated) "file:///android_asset/$Folder/$exerciseId$Extension" else null

    private companion object {
        const val Folder = "exercise_figures"
        const val Extension = ".gif"
    }
}
