package io.github.shek014.lifttrail.data

import org.junit.Assert.assertEquals
import org.junit.Test

class ExerciseContentTest {
    private val catalogIds = ExerciseCatalog.map { it.id }.toSet()

    @Test
    fun `every exercise has how to steps`() {
        val missing = catalogIds.filter { ExerciseInstructions[it].isNullOrEmpty() }
        assertEquals(emptyList<String>(), missing)
    }

    @Test
    fun `how to steps only exist for exercises in the catalog`() {
        assertEquals(emptySet<String>(), ExerciseInstructions.keys - catalogIds)
    }
}
