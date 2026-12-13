import org.jetbrains.kotlin.gradle.dsl.JvmTarget

/** The version in gradle.properties, such as 0.2.0-beta.1. */
val appVersion: String = providers.gradleProperty("appVersion").get()

/**
 * Turns the version into Android's version code, which must go up with every release: MAJOR, MINOR
 * and PATCH take two digits each, then test builds count up within them, alphas first, then betas,
 * then release candidates, and the final release after all of them. 0.2.0-beta.1 is 20031 and 1.0.0
 * is 1000099.
 */
fun versionCodeOf(version: String): Int {
    val match = Regex("""(\d+)\.(\d+)\.(\d+)(?:-(alpha|beta|rc)\.(\d+))?""").matchEntire(version)
        ?: error("appVersion must look like 1.2.3 or 1.2.3-beta.4, not $version")
    val (major, minor, patch, stage, number) = match.destructured
    require(minor.toInt() < 100 && patch.toInt() < 100) { "MINOR and PATCH must be below 100" }
    val step = when (stage) {
        "alpha" -> 0
        "beta" -> 30
        "rc" -> 60
        else -> 99
    } + (number.toIntOrNull() ?: 0)
    require(stage.isEmpty() || number.toInt() in 1..29) { "A test build's number must be from 1 to 29" }
    return major.toInt() * 1_000_000 + minor.toInt() * 10_000 + patch.toInt() * 100 + step
}

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.ksp)
    alias(libs.plugins.room)
}

android {
    namespace = "io.github.shek014.lifttrail"
    compileSdk = 36

    defaultConfig {
        applicationId = "io.github.shek014.lifttrail"
        minSdk = 26
        targetSdk = 36
        versionCode = versionCodeOf(appVersion)
        versionName = appVersion
    }

    // Release builds are signed with the key named by these environment variables, which CI fills in
    // from the repository's secrets. Without them, a release build is left unsigned.
    val keystore = System.getenv("LIFTTRAIL_KEYSTORE")
    signingConfigs {
        if (keystore != null) {
            create("release") {
                storeFile = file(keystore)
                storePassword = System.getenv("LIFTTRAIL_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("LIFTTRAIL_KEY_ALIAS")
                keyPassword = System.getenv("LIFTTRAIL_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            // Removes unused code and resources, which makes the app smaller and quicker to start.
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            if (keystore != null) signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }

    buildFeatures {
        compose = true
    }
}

kotlin {
    compilerOptions {
        jvmTarget.set(JvmTarget.JVM_11)
    }
}

room {
    // Room saves a description of each database version here, which later versions need to migrate user data.
    schemaDirectory("$projectDir/schemas")
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.runtime.compose)
    implementation(libs.androidx.lifecycle.process)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.activity.compose)
    implementation(libs.androidx.navigation.compose)

    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.material.icons.extended)

    implementation(libs.androidx.room.runtime)
    ksp(libs.androidx.room.compiler)

    implementation(libs.coil.compose)
    implementation(libs.coil.gif)

    debugImplementation(libs.androidx.ui.tooling)

    testImplementation(libs.junit)
}
