package com.kdnfitness.app;

import android.os.Bundle;
import android.webkit.WebSettings;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // KDN's own plugin: sends today's numbers to the home screen widget
        registerPlugin(KdnWidgetPlugin.class);
        // KDN's step plugin: the phone's own step sensor (counts only real walking steps)
        registerPlugin(KdnStepsPlugin.class);
        super.onCreate(savedInstanceState);
        // Exercise demo videos (muted) start on their own on the workout screen
        if (getBridge() != null && getBridge().getWebView() != null) {
            WebSettings ws = getBridge().getWebView().getSettings();
            ws.setMediaPlaybackRequiresUserGesture(false);
            // Gym Manager on tablets: the page sets its own layout width (same as the KDN Gym Manager app)
            ws.setUseWideViewPort(true);
            ws.setLoadWithOverviewMode(true);
        }
    }
}
