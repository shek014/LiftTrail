package io.github.shek014.lifttrail.data

/**
 * The staple exercises most people reach for, most common first within each group. Search lists
 * these ahead of rarer variations, so that searching "biceps" starts with curls.
 */
val CommonExercises: List<String> = listOf(
    // Chest
    "barbell_bench_press", "dumbbell_bench_press", "incline_barbell_bench_press", "incline_dumbbell_bench_press",
    "push_up", "chest_dip", "cable_crossover", "dumbbell_fly", "pec_deck", "machine_chest_press",
    "decline_barbell_bench_press", "incline_dumbbell_fly", "smith_machine_bench_press",
    // Back
    "pull_up", "lat_pulldown", "barbell_row", "dumbbell_row", "seated_cable_row", "chin_up", "deadlift",
    "t_bar_row", "close_grip_lat_pulldown", "chest_supported_dumbbell_row", "straight_arm_pulldown",
    "barbell_shrug", "dumbbell_shrug", "back_extension", "pendlay_row", "inverted_row",
    // Shoulders
    "overhead_press", "dumbbell_shoulder_press", "dumbbell_lateral_raise", "cable_lateral_raise", "face_pull",
    "arnold_press", "machine_shoulder_press", "reverse_dumbbell_fly", "reverse_pec_deck", "dumbbell_front_raise",
    "upright_row",
    // Biceps
    "dumbbell_curl", "barbell_curl", "hammer_curl", "preacher_curl", "ez_bar_curl", "incline_dumbbell_curl",
    "cable_curl", "concentration_curl", "dumbbell_preacher_curl", "barbell_preacher_curl", "dumbbell_spider_curl",
    // Triceps
    "triceps_pushdown", "triceps_pushdown_rope", "skull_crusher", "overhead_dumbbell_triceps_extension",
    "overhead_cable_triceps_extension", "close_grip_bench_press", "triceps_dip", "dumbbell_kickback", "bench_dip",
    // Forearms
    "wrist_curl", "reverse_wrist_curl", "reverse_curl", "farmers_carry",
    // Legs
    "barbell_back_squat", "romanian_deadlift", "leg_press", "bulgarian_split_squat", "front_squat",
    "dumbbell_lunge", "leg_extension", "lying_leg_curl", "seated_leg_curl", "barbell_hip_thrust", "goblet_squat",
    "hack_squat", "walking_lunge", "standing_calf_raise", "seated_calf_raise", "glute_bridge",
    "dumbbell_romanian_deadlift", "dumbbell_step_up", "sumo_deadlift", "hip_adduction_machine",
    "hip_abduction_machine", "good_morning",
    // Core
    "plank", "crunch", "hanging_leg_raise", "cable_crunch", "ab_wheel_rollout", "russian_twist", "side_plank",
    "lying_leg_raise", "bicycle_crunch", "hanging_knee_raise", "mountain_climber", "decline_crunch",
)

private val commonRanks: Map<String, Int> = CommonExercises.withIndex().associate { (index, id) -> id to index }

/** Where the exercise comes among [CommonExercises], or after all of them if it isn't one. */
fun commonRank(exerciseId: String): Int = commonRanks[exerciseId] ?: CommonExercises.size
