package com.kdnfitness.app;

import android.Manifest;
import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;
import android.os.SystemClock;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/**
 * The phone's own step counter (Sensor.TYPE_STEP_COUNTER). The sensor chip counts real walking
 * steps (it ignores shaking) all day, even when KDN is closed. It reports the total since the
 * phone last started; the web side keeps the last total and adds the difference to today.
 */
@CapacitorPlugin(
    name = "KdnSteps",
    permissions = { @Permission(alias = "activity", strings = { Manifest.permission.ACTIVITY_RECOGNITION }) }
)
public class KdnStepsPlugin extends Plugin implements SensorEventListener {
    private SensorManager sm;
    private Sensor counter;
    private boolean on = false;

    @Override
    public void load() {
        sm = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        counter = sm == null ? null : sm.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
    }

    private boolean granted() {
        return Build.VERSION.SDK_INT < 29 || getPermissionState("activity") == PermissionState.GRANTED;
    }

    private JSObject state() {
        JSObject r = new JSObject();
        r.put("available", counter != null);
        r.put("granted", granted());
        r.put("on", on);
        return r;
    }

    @PluginMethod
    public void info(PluginCall call) { call.resolve(state()); }

    @PluginMethod
    public void requestAccess(PluginCall call) {
        if (granted()) { call.resolve(state()); return; }
        requestPermissionForAlias("activity", call, "accessDone");
    }

    @PermissionCallback
    private void accessDone(PluginCall call) { call.resolve(state()); }

    @PluginMethod
    public void start(PluginCall call) {
        if (counter == null) { call.reject("No step sensor on this phone"); return; }
        if (!granted()) { call.reject("Physical activity permission not given"); return; }
        if (!on) { sm.registerListener(this, counter, SensorManager.SENSOR_DELAY_NORMAL); on = true; }
        call.resolve(state());
    }

    @PluginMethod
    public void stop(PluginCall call) {
        if (on && sm != null) sm.unregisterListener(this);
        on = false;
        call.resolve(state());
    }

    @Override
    public void onSensorChanged(SensorEvent e) {
        JSObject r = new JSObject();
        r.put("total", (double) e.values[0]);
        r.put("boot", System.currentTimeMillis() - SystemClock.elapsedRealtime());
        notifyListeners("steps", r);
    }

    @Override
    public void onAccuracyChanged(Sensor s, int a) {}

    @Override
    protected void handleOnPause() {
        super.handleOnPause();
        if (on && sm != null) sm.unregisterListener(this);
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        if (on && sm != null && counter != null) sm.registerListener(this, counter, SensorManager.SENSOR_DELAY_NORMAL);
    }
}
