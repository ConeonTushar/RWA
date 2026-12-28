package com.coneoncommunity.rwa

import android.content.Intent
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

  override fun getMainComponentName(): String = "RWA"

  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
    val payloadJson = intent.getStringExtra(SosPushReceiver.EXTRA_AUTO_NOTIFICATION_JSON)
    if (!payloadJson.isNullOrBlank()) {
      intent.removeExtra(SosPushReceiver.EXTRA_AUTO_NOTIFICATION_JSON)
      SosSoundModule.emitAutoLaunchNotification(payloadJson)
    }
  }
}
