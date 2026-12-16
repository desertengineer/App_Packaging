import Foundation
import UIKit
import Capacitor
import GoogleMobileAds

@objc(AdMobBridge)
public class AdMobBridge: CAPPlugin, CAPBridgedPlugin, FullScreenContentDelegate, BannerViewDelegate, NativeAdLoaderDelegate {

    public let identifier = "AdMobBridge"
    public let jsName = "AdMobBridge"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "showBanner", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "hideBanner", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "loadInterstitial", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "showInterstitial", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "loadRewarded", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "showRewarded", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "loadRewardedInterstitial", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "showRewardedInterstitial", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "loadAppOpen", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "showAppOpen", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "showNativeAd", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "hideNativeAd", returnType: CAPPluginReturnPromise)
    ]

    // Your Pre-Configured AdMob Ad Unit IDs
    private let appOpenUnitID = "ca-app-pub-2658659289706339/9443552777"
    private let bannerUnitID = "ca-app-pub-2658659289706339/6079022837"
    private let interstitialUnitID = "ca-app-pub-2658659289706339/8513614484"
    private let rewardedUnitID = "ca-app-pub-2658659289706339/5152953976"
    private let rewardedInterstitialUnitID = "ca-app-pub-2658659289706339/2043197600"
    private let nativeUnitID = "ca-app-pub-2658659289706339/1340490025"
    private let nativeBannerUnitID = "ca-app-pub-2658659289706339/7856587409"

    private var bannerView: BannerView?
    private var interstitialAd: InterstitialAd?
    private var rewardedAd: RewardedAd?
    private var rewardedInterstitialAd: RewardedInterstitialAd?
    private var appOpenAd: AppOpenAd?
    private var appOpenLoadTime: Date?
    private var adLoader: AdLoader?
    private var nativeContainer: UIView?

    // MARK: - Banner
    @objc func showBanner(_ call: CAPPluginCall) {
        let unitId = call.getString("adUnitId") ?? bannerUnitID
        let position = call.getString("position") ?? "bottom"

        DispatchQueue.main.async {
            guard let rootVC = self.bridge?.viewController else {
                call.reject("Missing root view controller")
                return
            }
            self.bannerView?.removeFromSuperview()

            let banner = BannerView(adSize: AdSizeBanner)
            banner.adUnitID = unitId
            banner.rootViewController = rootVC
            banner.delegate = self
            banner.translatesAutoresizingMaskIntoConstraints = false
            rootVC.view.addSubview(banner)

            let verticalConstraint = (position == "top")
                ? banner.topAnchor.constraint(equalTo: rootVC.view.safeAreaLayoutGuide.topAnchor)
                : banner.bottomAnchor.constraint(equalTo: rootVC.view.safeAreaLayoutGuide.bottomAnchor)

            NSLayoutConstraint.activate([
                banner.centerXAnchor.constraint(equalTo: rootVC.view.centerXAnchor),
                verticalConstraint
            ])

            banner.load(Request())
            self.bannerView = banner
            call.resolve(["status": "loading"])
        }
    }

    @objc func hideBanner(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.bannerView?.removeFromSuperview()
            self.bannerView = nil
            call.resolve(["status": "hidden"])
        }
    }

    // MARK: - Interstitial
    @objc func loadInterstitial(_ call: CAPPluginCall) {
        let unitId = call.getString("adUnitId") ?? interstitialUnitID
        InterstitialAd.load(with: unitId, request: Request()) { [weak self] ad, error in
            if let error = error {
                call.reject(error.localizedDescription)
                return
            }
            self?.interstitialAd = ad
            self?.interstitialAd?.fullScreenContentDelegate = self
            call.resolve(["status": "loaded"])
        }
    }

    @objc func showInterstitial(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let ad = self.interstitialAd, let rootVC = self.bridge?.viewController else {
                call.reject("Interstitial not ready")
                return
            }
            ad.present(from: rootVC)
            self.interstitialAd = nil
            call.resolve(["status": "shown"])
        }
    }

    // MARK: - Rewarded
    @objc func loadRewarded(_ call: CAPPluginCall) {
        let unitId = call.getString("adUnitId") ?? rewardedUnitID
        RewardedAd.load(with: unitId, request: Request()) { [weak self] ad, error in
            if let error = error {
                call.reject(error.localizedDescription)
                return
            }
            self?.rewardedAd = ad
            self?.rewardedAd?.fullScreenContentDelegate = self
            call.resolve(["status": "loaded"])
        }
    }

    @objc func showRewarded(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let ad = self.rewardedAd, let rootVC = self.bridge?.viewController else {
                call.reject("Rewarded ad not ready")
                return
            }
            ad.present(from: rootVC) {
                let reward = ad.adReward
                self.notifyListeners("onRewardedEarned", data: [
                    "type": reward.type,
                    "amount": reward.amount
                ])
            }
            self.rewardedAd = nil
            call.resolve(["status": "shown"])
        }
    }

    // MARK: - Rewarded Interstitial
    @objc func loadRewardedInterstitial(_ call: CAPPluginCall) {
        let unitId = call.getString("adUnitId") ?? rewardedInterstitialUnitID
        RewardedInterstitialAd.load(with: unitId, request: Request()) { [weak self] ad, error in
            if let error = error {
                call.reject(error.localizedDescription)
                return
            }
            self?.rewardedInterstitialAd = ad
            self?.rewardedInterstitialAd?.fullScreenContentDelegate = self
            call.resolve(["status": "loaded"])
        }
    }

    @objc func showRewardedInterstitial(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let ad = self.rewardedInterstitialAd, let rootVC = self.bridge?.viewController else {
                call.reject("Rewarded Interstitial not ready")
                return
            }
            ad.present(from: rootVC) {
                let reward = ad.adReward
                self.notifyListeners("onRewardedEarned", data: [
                    "type": reward.type,
                    "amount": reward.amount
                ])
            }
            self.rewardedInterstitialAd = nil
            call.resolve(["status": "shown"])
        }
    }

    // MARK: - App Open (with 4-hour expiration check)
    @objc func loadAppOpen(_ call: CAPPluginCall) {
        let unitId = call.getString("adUnitId") ?? appOpenUnitID
        AppOpenAd.load(with: unitId, request: Request()) { [weak self] ad, error in
            if let error = error {
                call.reject(error.localizedDescription)
                return
            }
            self?.appOpenAd = ad
            self?.appOpenAd?.fullScreenContentDelegate = self
            self?.appOpenLoadTime = Date()
            call.resolve(["status": "loaded"])
        }
    }

    @objc func showAppOpen(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let ad = self.appOpenAd,
                  let loadTime = self.appOpenLoadTime,
                  Date().timeIntervalSince(loadTime) < 4 * 3600,
                  let rootVC = self.bridge?.viewController else {
                call.reject("App Open ad not ready or expired")
                return
            }
            ad.present(from: rootVC)
            self.appOpenAd = nil
            call.resolve(["status": "shown"])
        }
    }

    // MARK: - Native / Native Banner (Bottom Card with Close Button)
    @objc func showNativeAd(_ call: CAPPluginCall) {
        let isBanner = call.getBool("isBanner") ?? false
        let unitId = call.getString("adUnitId") ?? (isBanner ? nativeBannerUnitID : nativeUnitID)

        DispatchQueue.main.async {
            guard let rootVC = self.bridge?.viewController else {
                call.reject("Missing root view controller")
                return
            }
            self.adLoader = AdLoader(
                adUnitID: unitId,
                rootViewController: rootVC,
                adTypes: [.native],
                options: nil
            )
            self.adLoader?.delegate = self
            self.adLoader?.load(Request())
            call.resolve(["status": "loading"])
        }
    }

    @objc func hideNativeAd(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.nativeContainer?.removeFromSuperview()
            self.nativeContainer = nil
            call.resolve(["status": "hidden"])
        }
    }

    public func adLoader(_ adLoader: AdLoader, didReceive nativeAd: NativeAd) {
        guard let rootVC = self.bridge?.viewController else { return }
        self.nativeContainer?.removeFromSuperview()

        let adView = NativeAdView()
        adView.nativeAd = nativeAd
        adView.backgroundColor = UIColor.systemBackground
        adView.layer.cornerRadius = 10
        adView.layer.shadowOpacity = 0.2
        adView.translatesAutoresizingMaskIntoConstraints = false

        let headline = UILabel()
        headline.text = nativeAd.headline
        headline.font = UIFont.boldSystemFont(ofSize: 14)
        headline.translatesAutoresizingMaskIntoConstraints = false
        adView.headlineView = headline
        adView.addSubview(headline)
        let cta = UIButton(type: .system)
        cta.setTitle(nativeAd.callToAction ?? "Open", for: .normal)
        cta.translatesAutoresizingMaskIntoConstraints = false
        adView.callToActionView = cta
        adView.addSubview(cta)
        let closeBtn = UIButton(type: .close)
        closeBtn.translatesAutoresizingMaskIntoConstraints = false
        closeBtn.addTarget(self, action: #selector(dismissNativeCard), for: .touchUpInside)
        adView.addSubview(closeBtn)
        rootVC.view.addSubview(adView)
        NSLayoutConstraint.activate([
        adView.leadingAnchor.constraint(equalTo: rootVC.view.leadingAnchor, constant: 12),
        adView.trailingAnchor.constraint(equalTo: rootVC.view.trailingAnchor, constant: -12),
        adView.bottomAnchor.constraint(equalTo: rootVC.view.safeAreaLayoutGuide.bottomAnchor, constant: -8),
        adView.heightAnchor.constraint(equalToConstant: 72),
        headline.leadingAnchor.constraint(equalTo: adView.leadingAnchor, constant: 12),
        headline.centerYAnchor.constraint(equalTo: adView.centerYAnchor),
        headline.trailingAnchor.constraint(lessThanOrEqualTo: cta.leadingAnchor, constant: -8),
        cta.trailingAnchor.constraint(equalTo: closeBtn.leadingAnchor, constant: -8),
        cta.centerYAnchor.constraint(equalTo: adView.centerYAnchor),
        closeBtn.trailingAnchor.constraint(equalTo: adView.trailingAnchor, constant: -8),
        closeBtn.topAnchor.constraint(equalTo: adView.topAnchor, constant: 6)
        ])
        self.nativeContainer = adView
        self.notifyListeners("onNativeLoaded", data: ["headline": nativeAd.headline ?? ""])
        }
        public func adLoader(_ adLoader: AdLoader, didFailToReceiveAdWithError error: Error) {
        self.notifyListeners("onNativeFailed", data: ["error": error.localizedDescription])
        }
        @objc private func dismissNativeCard() {
        self.nativeContainer?.removeFromSuperview()
        self.nativeContainer = nil
        }
        // MARK: - Fullscreen Events
        public func adDidDismissFullScreenContent(_ ad: FullScreenPresentingAd) {
        self.notifyListeners("onAdDismissed", data: [:])
        }
        public func ad(_ ad: FullScreenPresentingAd, didFailToPresentFullScreenContentWithError error: Error) {
        self.notifyListeners("onAdFailedToShow", data: ["error": error.localizedDescription])
        }
        }