package io.github.shek014.lifttrail.data

import android.content.res.AssetManager

/**
 * Finds the animations bundled with the app. Not every exercise has one yet, and a variation may
 * borrow the animation of the movement it's based on.
 *
 * There are two sets: drawings adapted from Everkinetic, which need a credit wherever they're shown,
 * and 3D figures made for LiftTrail by tools/figures.
 */
class ExerciseMedia(private val assets: AssetManager) {
    private fun animated(folder: String) = lazy {
        assets.list(folder).orEmpty()
            .filter { it.endsWith(Extension) }
            .map { it.removeSuffix(Extension) }
            .toSet()
    }

    private val drawings by animated(DrawingsFolder)
    private val figures by animated(FiguresFolder)

    private val borrowedDrawings by lazy {
        ExerciseVariations.mapNotNull { variation -> variation.drawing?.let { variation.exercise.id to it } }.toMap()
    }

    /** The address of the exercise's animation, or null if it doesn't have one. */
    fun animationUri(exerciseId: String): String? {
        val borrowed = borrowedDrawings[exerciseId]
        return when {
            exerciseId in drawings -> uri(DrawingsFolder, exerciseId)
            exerciseId in figures -> uri(FiguresFolder, exerciseId)
            borrowed != null -> uri(DrawingsFolder, borrowed)
            else -> null
        }
    }

    companion object {
        private const val DrawingsFolder = "exercise_media"
        private const val FiguresFolder = "exercise_figures"
        private const val Extension = ".gif"

        private fun uri(folder: String, name: String) = "file:///android_asset/$folder/$name$Extension"

        /**
         * Whether the animation is one of Everkinetic's drawings. Those are black and white and get
         * recoloured to suit the theme, and their license asks for a credit. The 3D figures are shown
         * as they are, on a transparent background.
         */
        fun isDrawing(uri: String) = uri.startsWith("file:///android_asset/$DrawingsFolder/")
    }
}
