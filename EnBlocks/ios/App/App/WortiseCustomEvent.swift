import Foundation
import UIKit
import GoogleMobileAds
import WortiseSDK

@objc(WortiseCustomEvent)
public class WortiseCustomEvent: NSObject, MediationAdapter {

    // Your Wortise App ID & Default Ad Unit Fallbacks
    private static let defaultAppID = "bddbd814-65b5-443b-90aa-6492cf570840"
    private static let defaultBannerID = "4157a46d-9cc5-4374-b836-a1e306bf4d8d"
    private static let defaultInterstitialID = "fe463fe4-9972-4d2a-9d8c-3f0f2816c8d6"
    private static let defaultRewardedID = "26431265-8d35-4588-8588-80918bf910f4"
    private static let defaultAppOpenID = "c6341ae6-b111-4947-b8aa-3f683bc31db0"

    private var bannerLoader: WortiseBannerLoader?
    private var interstitialLoader: WortiseInterstitialLoader?
    private var rewardedLoader: WortiseRewardedLoader?
    private var appOpenLoader: WortiseAppOpenLoader?

    public required override init() {
        super.init()
    }

    public static func adapterVersion() -> VersionNumber {
        return VersionNumber(majorVersion: 1, minorVersion: 0, patchVersion: 0)
    }

    public static func adSDKVersion() -> VersionNumber {
        return VersionNumber(majorVersion: 1, minorVersion: 8, patchVersion: 0)
    }

    public static func networkExtrasClass() -> AdNetworkExtras.Type? {
        return nil
    }

    public static func setUpWith(
        _ configuration: MediationServerConfiguration,
        completionHandler: @escaping GADMediationAdapterSetUpCompletionBlock
    ) {
        let appId = (Bundle.main.object(forInfoDictionaryKey: "WortiseAppID") as? String) ?? defaultAppID
        WortiseAds.shared.initialize(assetKey: appId) {
            completionHandler(nil)
        }
    }

    // MARK: - Load Banner
    public func loadBanner(
        for adConfiguration: MediationBannerAdConfiguration,
        completionHandler: @escaping GADMediationBannerLoadCompletionHandler
    ) {
        let unitId = adConfiguration.credentials.settings["parameter"] as? String ?? Self.defaultBannerID
        bannerLoader = WortiseBannerLoader(unitId: unitId, completionHandler: completionHandler)
        bannerLoader?.load(rootViewController: adConfiguration.topViewController)
    }

    // MARK: - Load Interstitial
    public func loadInterstitial(
        for adConfiguration: MediationInterstitialAdConfiguration,
        completionHandler: @escaping GADMediationInterstitialLoadCompletionHandler
    ) {
        let unitId = adConfiguration.credentials.settings["parameter"] as? String ?? Self.defaultInterstitialID
        interstitialLoader = WortiseInterstitialLoader(unitId: unitId, completionHandler: completionHandler)
        interstitialLoader?.load()
    }

    // MARK: - Load Rewarded
    public func loadRewardedAd(
        for adConfiguration: MediationRewardedAdConfiguration,
        completionHandler: @escaping GADMediationRewardedLoadCompletionHandler
    ) {
        let unitId = adConfiguration.credentials.settings["parameter"] as? String ?? Self.defaultRewardedID
        rewardedLoader = WortiseRewardedLoader(unitId: unitId, completionHandler: completionHandler)
        rewardedLoader?.load()
    }

    // MARK: - Load App Open
    public func loadAppOpenAd(
        for adConfiguration: MediationAppOpenAdConfiguration,
        completionHandler: @escaping GADMediationAppOpenLoadCompletionHandler
    ) {
        let unitId = adConfiguration.credentials.settings["parameter"] as? String ?? Self.defaultAppOpenID
        appOpenLoader = WortiseAppOpenLoader(unitId: unitId, completionHandler: completionHandler)
        appOpenLoader?.load()
    }
}

// MARK: - Wortise Banner Delegate Bridge
private class WortiseBannerLoader: NSObject, MediationBannerAd, WABannerDelegate {
    private let unitId: String
    private let completionHandler: GADMediationBannerLoadCompletionHandler
    private var delegate: MediationBannerAdEventDelegate?
    private var bannerAd: WABannerAd?

    var view: UIView { bannerAd ?? UIView() }

    init(unitId: String, completionHandler: @escaping GADMediationBannerLoadCompletionHandler) {
        self.unitId = unitId
        self.completionHandler = completionHandler
    }

    func load(rootViewController: UIViewController?) {
        DispatchQueue.main.async {
            let banner = WABannerAd()
            banner.adUnitId = self.unitId
            banner.adSize = WAAdSize.height50
            banner.rootViewController = rootViewController
            banner.delegate = self
            banner.loadAd()
            self.bannerAd = banner
        }
    }

    func didLoad(bannerAd: WABannerAd) {
        delegate = completionHandler(self, nil)
    }

    func didFailToLoad(bannerAd: WABannerAd, error: WAAdError) {
        let err = NSError(domain: "WortiseCustomEvent", code: 1, userInfo: [NSLocalizedDescriptionKey: String(describing: error)])
        _ = completionHandler(nil, err)
    }

    func didClick(bannerAd: WABannerAd) {
        delegate?.reportClick()
    }

    func didImpress(bannerAd: WABannerAd) {
        delegate?.reportImpression()
    }
}

// MARK: - Wortise Interstitial Delegate Bridge
private class WortiseInterstitialLoader: NSObject, MediationInterstitialAd, WAInterstitialDelegate {
    private let unitId: String
    private let completionHandler: GADMediationInterstitialLoadCompletionHandler
    private var delegate: MediationInterstitialAdEventDelegate?
    private var interstitial: WAInterstitialAd?

    init(unitId: String, completionHandler: @escaping GADMediationInterstitialLoadCompletionHandler) {
        self.unitId = unitId
        self.completionHandler = completionHandler
    }

    func load() {
        let ad = WAInterstitialAd(adUnitId: unitId)
        ad.delegate = self
        ad.loadAd()
        self.interstitial = ad
    }

    func present(from viewController: UIViewController) {
        if interstitial?.isAvailable == true {
            interstitial?.showAd(from: viewController)
        } else {
            let err = NSError(domain: "WortiseCustomEvent", code: 2, userInfo: [NSLocalizedDescriptionKey: "Wortise interstitial not ready"])
            delegate?.didFailToPresentWithError(err)
        }
    }

    func didLoad(interstitialAd: WAInterstitialAd) {
        delegate = completionHandler(self, nil)
    }

    func didFailToLoad(interstitialAd: WAInterstitialAd, error: WAAdError) {
        let err = NSError(domain: "WortiseCustomEvent", code: 2, userInfo: [NSLocalizedDescriptionKey: String(describing: error)])
        _ = completionHandler(nil, err)
    }

    func didShow(interstitialAd: WAInterstitialAd) {
        delegate?.willPresentFullScreenView()
        delegate?.reportImpression()
    }

    func didClick(interstitialAd: WAInterstitialAd) {
        delegate?.reportClick()
    }

    func didDismiss(interstitialAd: WAInterstitialAd) {
        delegate?.didDismissFullScreenView()
    }
}

// MARK: - Wortise Rewarded Delegate Bridge
private class WortiseRewardedLoader: NSObject, MediationRewardedAd, WARewardedDelegate {
    private let unitId: String
    private let completionHandler: GADMediationRewardedLoadCompletionHandler
    private var delegate: MediationRewardedAdEventDelegate?
    private var rewarded: WARewardedAd?

    init(unitId: String, completionHandler: @escaping GADMediationRewardedLoadCompletionHandler) {
        self.unitId = unitId
        self.completionHandler = completionHandler
    }

    func load() {
        let ad = WARewardedAd(adUnitId: unitId)
        ad.delegate = self
        ad.loadAd()
        self.rewarded = ad
    }

    func present(from viewController: UIViewController) {
        if rewarded?.isAvailable == true {
            rewarded?.showAd(from: viewController)
        } else {
            let err = NSError(domain: "WortiseCustomEvent", code: 3, userInfo: [NSLocalizedDescriptionKey: "Wortise rewarded not ready"])
            delegate?.didFailToPresentWithError(err)
        }
    }

    func didLoad(rewardedAd: WARewardedAd) {
        delegate = completionHandler(self, nil)
    }

    func didFailToLoad(rewardedAd: WARewardedAd, error: WAAdError) {
        let err = NSError(domain: "WortiseCustomEvent", code: 3, userInfo: [NSLocalizedDescriptionKey: String(describing: error)])
        _ = completionHandler(nil, err)
    }

    func didShow(rewardedAd: WARewardedAd) {
        delegate?.willPresentFullScreenView()
        delegate?.reportImpression()
    }

    func didClick(rewardedAd: WARewardedAd) {
        delegate?.reportClick()
    }

    func didDismiss(rewardedAd: WARewardedAd) {
        delegate?.didDismissFullScreenView()
    }

    func didComplete(rewardedAd: WARewardedAd, reward: WAReward) {
        delegate?.didRewardUser()
    }
}

// MARK: - Wortise App Open Delegate Bridge
private class WortiseAppOpenLoader: NSObject, MediationAppOpenAd, WAAppOpenDelegate {
    private let unitId: String
    private let completionHandler: GADMediationAppOpenLoadCompletionHandler
    private var delegate: MediationAppOpenAdEventDelegate?
    private var appOpen: WAAppOpenAd?

    init(unitId: String, completionHandler: @escaping GADMediationAppOpenLoadCompletionHandler) {
        self.unitId = unitId
        self.completionHandler = completionHandler
    }

    func load() {
        let ad = WAAppOpenAd(adUnitId: unitId)
        ad.delegate = self
        ad.loadAd()
        self.appOpen = ad
    }

    func present(from viewController: UIViewController) {
        if appOpen?.isAvailable == true {
            appOpen?.showAd(from: viewController)
        } else {
            let err = NSError(domain: "WortiseCustomEvent", code: 4, userInfo: [NSLocalizedDescriptionKey: "Wortise app open not ready"])
            delegate?.didFailToPresentWithError(err)
        }
    }

    func didLoad(appOpenAd: WAAppOpenAd) {
        delegate = completionHandler(self, nil)
    }

    func didFailToLoad(appOpenAd: WAAppOpenAd, error: WAAdError) {
        let err = NSError(domain: "WortiseCustomEvent", code: 4, userInfo: [NSLocalizedDescriptionKey: String(describing: error)])
        _ = completionHandler(nil, err)
    }
    func didShow(appOpenAd: WAAppOpenAd) {
        delegate?.willPresentFullScreenView()
        delegate?.reportImpression()
    }
    func didClick(appOpenAd: WAAppOpenAd) {
        delegate?.reportClick()
    }
    func didDismiss(appOpenAd: WAAppOpenAd) {
        delegate?.didDismissFullScreenView()
    }
}