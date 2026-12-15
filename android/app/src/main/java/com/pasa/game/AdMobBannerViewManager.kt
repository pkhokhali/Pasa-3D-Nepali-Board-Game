package com.pasa.game

import android.content.Context
import android.util.Log
import android.view.Gravity
import android.view.View
import android.widget.FrameLayout
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.annotations.ReactProp
import com.google.android.gms.ads.AdListener
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.AdSize
import com.google.android.gms.ads.AdView
import com.google.android.gms.ads.LoadAdError

/**
 * Container FrameLayout that hosts an Anchored Adaptive AdMob Banner AdView
 * and forces React Native layout passes whenever the ad finishes loading.
 */
class AdMobBannerContainer(context: Context) : FrameLayout(context) {
  private var adView: AdView? = null
  private var currentUnitId: String? = null

  private val measureAndLayout = Runnable {
    measure(
      MeasureSpec.makeMeasureSpec(width, MeasureSpec.EXACTLY),
      MeasureSpec.makeMeasureSpec(height, MeasureSpec.EXACTLY)
    )
    layout(left, top, right, bottom)
  }

  override fun requestLayout() {
    super.requestLayout()
    post(measureAndLayout)
  }

  fun setAdUnitId(unitId: String) {
    if (unitId.isBlank() || unitId == currentUnitId) return
    currentUnitId = unitId
    loadBanner(unitId)
  }

  private fun computeAdaptiveAdSize(): AdSize {
    val metrics = context.resources.displayMetrics
    val adWidthDp = (metrics.widthPixels / metrics.density).toInt().coerceAtLeast(320)
    return AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(context, adWidthDp)
  }

  private fun loadBanner(unitId: String) {
    destroyAd()

    val newAdView = AdView(context).apply {
      adUnitId = unitId
      setAdSize(computeAdaptiveAdSize())
      adListener = object : AdListener() {
        override fun onAdLoaded() {
          Log.d("PasaAdMob", "Banner ad loaded successfully")
          visibility = View.VISIBLE
          post(measureAndLayout)
        }

        override fun onAdFailedToLoad(error: LoadAdError) {
          Log.w("PasaAdMob", "Banner ad failed to load: ${error.message}")
        }
      }
    }

    val params = LayoutParams(
      LayoutParams.MATCH_PARENT,
      LayoutParams.WRAP_CONTENT,
      Gravity.CENTER
    )
    addView(newAdView, params)
    adView = newAdView

    val adRequest = AdRequest.Builder().build()
    newAdView.loadAd(adRequest)
  }

  fun destroyAd() {
    adView?.let {
      removeView(it)
      it.destroy()
    }
    adView = null
  }
}

class AdMobBannerViewManager : SimpleViewManager<AdMobBannerContainer>() {
  override fun getName(): String = "AdMobBannerView"

  override fun createViewInstance(reactContext: ThemedReactContext): AdMobBannerContainer {
    return AdMobBannerContainer(reactContext)
  }

  @ReactProp(name = "adUnitId")
  fun setAdUnitId(view: AdMobBannerContainer, adUnitId: String?) {
    if (!adUnitId.isNullOrBlank()) {
      view.setAdUnitId(adUnitId)
    }
  }

  override fun onDropViewInstance(view: AdMobBannerContainer) {
    view.destroyAd()
    super.onDropViewInstance(view)
  }
}
