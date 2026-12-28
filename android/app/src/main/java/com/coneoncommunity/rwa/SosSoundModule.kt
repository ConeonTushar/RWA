package com.coneoncommunity.rwa

import android.media.AudioAttributes
import android.media.MediaPlayer
import android.net.Uri
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule

class SosSoundModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  private var mediaPlayer: MediaPlayer? = null

  init {
    activeReactContext = reactContext
  }

  companion object {
    private const val EVENT_AUTO_LAUNCH_NOTIFICATION = "SosAutoLaunchNotification"

    @Volatile
    private var activeReactContext: ReactApplicationContext? = null

    fun emitAutoLaunchNotification(payloadJson: String) {
      try {
        val ctx = activeReactContext ?: return
        if (ctx.hasActiveReactInstance()) {
          ctx
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit(EVENT_AUTO_LAUNCH_NOTIFICATION, payloadJson)
        }
      } catch (_: Exception) {
        // Ignore if JS bridge is not ready yet
      }
    }
  }

  override fun getName(): String = "SosSound"

  @ReactMethod
  fun consumeInitialAutoLaunchNotification(promise: Promise) {
    try {
      val activity = reactContext.currentActivity
      val intent = activity?.intent
      val payloadJson = intent?.getStringExtra(SosPushReceiver.EXTRA_AUTO_NOTIFICATION_JSON)
      if (!payloadJson.isNullOrBlank()) {
        intent.removeExtra(SosPushReceiver.EXTRA_AUTO_NOTIFICATION_JSON)
        promise.resolve(payloadJson)
      } else {
        promise.resolve(null)
      }
    } catch (_: Exception) {
      promise.resolve(null)
    }
  }

  @ReactMethod
  fun playMedicalAlert() {
    try {
      stopAlertInternal()

      val uri = Uri.parse("android.resource://${reactContext.packageName}/${R.raw.medical_alert}")
      val player = MediaPlayer().apply {
        setAudioAttributes(
          AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build(),
        )
        setDataSource(reactContext, uri)
        isLooping = true
        prepare()
        start()
      }
      mediaPlayer = player
    } catch (_: Exception) {
      stopAlertInternal()
    }
  }

  @ReactMethod
  fun stopAlert() {
    stopAlertInternal()
  }

  private fun stopAlertInternal() {
    try {
      mediaPlayer?.let { player ->
        if (player.isPlaying) {
          player.stop()
        }
        player.release()
      }
    } catch (_: Exception) {
      // Ignore cleanup errors
    } finally {
      mediaPlayer = null
    }
  }

  override fun invalidate() {
    if (activeReactContext === reactContext) {
      activeReactContext = null
    }
    stopAlertInternal()
    super.invalidate()
  }
}
