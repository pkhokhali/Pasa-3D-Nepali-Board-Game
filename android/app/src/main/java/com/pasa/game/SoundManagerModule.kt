package com.pasa.game

import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.SoundPool
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/**
 * Low-latency polyphonic SoundPool + MediaPlayer ambient BGM module ("PasaAudio").
 * Automatically pauses ambient music when the app goes to background.
 */
class SoundManagerModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext), LifecycleEventListener {

  private var soundPool: SoundPool? = null
  private val soundIds = mutableMapOf<String, Int>()
  private var bgmPlayer: MediaPlayer? = null
  private var bgmDesired = false
  private var bgmVolume = 0.24f

  init {
    reactContext.addLifecycleEventListener(this)

    val attrs = AudioAttributes.Builder()
      .setUsage(AudioAttributes.USAGE_GAME)
      .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
      .build()

    val pool = SoundPool.Builder()
      .setMaxStreams(12)
      .setAudioAttributes(attrs)
      .build()

    soundPool = pool

    val names = listOf(
      "cowrie_clack_1",
      "cowrie_clack_2",
      "cowrie_clack_3",
      "cowrie_clack_4",
      "cowrie_clack_5",
      "cowrie_rattle",
      "pawn_hop",
      "pawn_select",
      "capture_hit",
      "special_chime",
      "victory_fanfare"
    )

    for (name in names) {
      val resId = reactContext.resources.getIdentifier(name, "raw", reactContext.packageName)
      if (resId != 0) {
        soundIds[name] = pool.load(reactContext, resId, 1)
      }
    }
  }

  override fun getName(): String = "PasaAudio"

  @ReactMethod
  fun playSound(name: String, volume: Double, rate: Double) {
    val pool = soundPool ?: return
    val id = soundIds[name] ?: return
    val clampedVol = volume.toFloat().coerceIn(0.05f, 1.0f)
    val clampedRate = rate.toFloat().coerceIn(0.75f, 1.35f)
    pool.play(id, clampedVol, clampedVol, 1, 0, clampedRate)
  }

  @ReactMethod
  fun startMusic(volume: Double) {
    bgmDesired = true
    bgmVolume = volume.toFloat().coerceIn(0.02f, 0.8f)

    try {
      if (bgmPlayer == null) {
        val resId = reactContext.resources.getIdentifier(
          "bgm_nepali_ambient",
          "raw",
          reactContext.packageName
        )
        if (resId == 0) return
        bgmPlayer = MediaPlayer.create(reactContext, resId)?.apply {
          isLooping = true
          setVolume(bgmVolume, bgmVolume)
        }
      } else {
        bgmPlayer?.setVolume(bgmVolume, bgmVolume)
      }

      if (bgmPlayer?.isPlaying == false) {
        bgmPlayer?.start()
      }
    } catch (_: Exception) {
      // Ignore audio focus edge cases
    }
  }

  @ReactMethod
  fun stopMusic() {
    bgmDesired = false
    try {
      if (bgmPlayer?.isPlaying == true) {
        bgmPlayer?.pause()
      }
    } catch (_: Exception) {
    }
  }

  override fun onHostResume() {
    if (bgmDesired) {
      try {
        if (bgmPlayer?.isPlaying == false) {
          bgmPlayer?.start()
        }
      } catch (_: Exception) {
      }
    }
  }

  override fun onHostPause() {
    try {
      if (bgmPlayer?.isPlaying == true) {
        bgmPlayer?.pause()
      }
    } catch (_: Exception) {
    }
  }

  override fun onHostDestroy() {
    releaseAll()
  }

  private fun releaseAll() {
    try {
      bgmPlayer?.stop()
      bgmPlayer?.release()
    } catch (_: Exception) {
    }
    bgmPlayer = null
    soundPool?.release()
    soundPool = null
    soundIds.clear()
  }

  override fun invalidate() {
    reactContext.removeLifecycleEventListener(this)
    releaseAll()
    super.invalidate()
  }
}
