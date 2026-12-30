package com.coneoncommunity.rwa

import android.app.ActivityManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import androidx.core.app.NotificationCompat
import org.json.JSONObject

class SosPushReceiver : BroadcastReceiver() {

  companion object {
    const val EXTRA_AUTO_NOTIFICATION_JSON = "rwa_auto_notification_json"
    private const val CHANNEL_ID = "rwa_urgent_alert_channel"
    private const val CHANNEL_NAME = "Urgent Society Alerts"
    private const val FULLSCREEN_NOTIFICATION_ID = 99101
  }

  override fun onReceive(context: Context, intent: Intent?) {
    val extras = intent?.extras ?: return

    // Foreground messages are already handled immediately by JS onMessage()
    if (isAppInForeground(context)) {
      return
    }

    val payloadJson = buildRemoteMessageJson(extras) ?: return

    // Only auto-launch the full-screen modal for type === "sos"
    val dataObj = payloadJson.optJSONObject("data")
    val type = dataObj?.optString("type")?.trim()
    if (!type.equals("sos", ignoreCase = true)) {
      return
    }

    val launchIntent = Intent(context, MainActivity::class.java).apply {
      flags = Intent.FLAG_ACTIVITY_NEW_TASK or
        Intent.FLAG_ACTIVITY_SINGLE_TOP or
        Intent.FLAG_ACTIVITY_CLEAR_TOP
      putExtra(EXTRA_AUTO_NOTIFICATION_JSON, payloadJson.toString())
    }

    val pendingIntent = PendingIntent.getActivity(
      context,
      FULLSCREEN_NOTIFICATION_ID,
      launchIntent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )

    val notificationObj = payloadJson.optJSONObject("notification")
    val title = notificationObj?.optString("title").takeIf { !it.isNullOrBlank() } ?: "New Alert"
    val body = notificationObj?.optString("body").takeIf { !it.isNullOrBlank() } ?: "Tap to view details"

    showFullScreenNotification(context, title, body, pendingIntent)

    // Attempt immediate foreground launch when permitted by the device/OS
    try {
      context.startActivity(launchIntent)
    } catch (_: Exception) {
      // Fallback relies on fullScreenIntent above when background launch is restricted
    }
  }

  private fun isAppInForeground(context: Context): Boolean {
    val activityManager =
      context.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager ?: return false
    val processes = activityManager.runningAppProcesses ?: return false
    val packageName = context.packageName
    return processes.any { process ->
      process.processName == packageName &&
        process.importance == ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND
    }
  }

  private fun buildRemoteMessageJson(extras: Bundle): JSONObject? {
    val messageId =
      extras.getString("google.message_id") ?: extras.getString("message_id") ?: ""
    val title = extras.getString("gcm.notification.title") ?: extras.getString("title") ?: ""
    val body = extras.getString("gcm.notification.body") ?: extras.getString("body") ?: ""
    val sentTime = extras.getLong("google.sent_time", System.currentTimeMillis())

    val dataObj = JSONObject()
    for (key in extras.keySet()) {
      if (
        key.startsWith("google.") ||
        key.startsWith("gcm.") ||
        key == "from" ||
        key == "collapse_key" ||
        key == "message_type"
      ) {
        continue
      }
      val value = extras.get(key)
      if (value is String) {
        dataObj.put(key, value)
      } else if (value != null) {
        dataObj.put(key, value.toString())
      }
    }

    if (title.isBlank() && body.isBlank() && dataObj.length() == 0) {
      return null
    }

    val notificationObj = JSONObject().apply {
      if (title.isNotBlank()) put("title", title)
      if (body.isNotBlank()) put("body", body)
    }

    return JSONObject().apply {
      if (messageId.isNotBlank()) put("messageId", messageId)
      put("sentTime", sentTime)
      put("notification", notificationObj)
      put("data", dataObj)
    }
  }

  private fun showFullScreenNotification(
    context: Context,
    title: String,
    body: String,
    fullScreenPendingIntent: PendingIntent,
  ) {
    val notificationManager =
      context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager ?: return

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val channel = NotificationChannel(
        CHANNEL_ID,
        CHANNEL_NAME,
        NotificationManager.IMPORTANCE_HIGH,
      ).apply {
        lockscreenVisibility = android.app.Notification.VISIBILITY_PUBLIC
        enableVibration(true)
      }
      notificationManager.createNotificationChannel(channel)
    }

    val notification = NotificationCompat.Builder(context, CHANNEL_ID)
      .setSmallIcon(R.mipmap.ic_launcher)
      .setContentTitle(title)
      .setContentText(body)
      .setPriority(NotificationCompat.PRIORITY_MAX)
      .setCategory(NotificationCompat.CATEGORY_ALARM)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setAutoCancel(true)
      .setContentIntent(fullScreenPendingIntent)
      .setFullScreenIntent(fullScreenPendingIntent, true)
      .build()

    notificationManager.notify(FULLSCREEN_NOTIFICATION_ID, notification)
  }
}
