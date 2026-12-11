const crypto = require("crypto");

const ROTATION_SECONDS = 5;

const generateSecretKey = () => {
    return crypto.randomBytes(32).toString("hex");
};

const signPayload = (facilityId, gateType, bucket, secretKey) => {
    const raw = `${facilityId}|${gateType}|${bucket}`;
    return crypto.createHmac("sha256", secretKey).update(raw).digest("base64url");
};

const generateGateQrToken = (facilityId, gateType, secretKey) => {
    const nowSeconds = Math.floor(Date.now() / 1000);
    const bucket = Math.floor(nowSeconds / ROTATION_SECONDS);
    const validForSeconds = ROTATION_SECONDS - (nowSeconds % ROTATION_SECONDS);

    return {
        qr_payload: {
            f: String(facilityId),
            g: gateType,
            t: bucket,
            s: signPayload(facilityId, gateType, bucket, secretKey),
        },
        valid_for_seconds: validForSeconds,
    };
};

const verifyGateQrToken = (qrPayload, expectedGateType, secretKey) => {
    if (!qrPayload || typeof qrPayload !== "object") {
        return { valid: false, reason: "Invalid QR payload format" };
    }

    const { f, g, t, s } = qrPayload;
    if (!f || !g || typeof t !== "number" || !s) {
        return { valid: false, reason: "Missing required QR fields" };
    }

    if (g !== expectedGateType) {
        return { valid: false, reason: `Invalid gate type: expected ${expectedGateType}` };
    }

    const currentBucket = Math.floor(Date.now() / 1000 / ROTATION_SECONDS);
    if (t !== currentBucket && t !== currentBucket - 1) {
        return { valid: false, reason: "QR code has expired or is from the future" };
    }

    const expectedSig = signPayload(f, g, t, secretKey);
    const sigBuf = Buffer.from(s);
    const expectedBuf = Buffer.from(expectedSig);

    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
        return { valid: false, reason: "Invalid QR signature" };
    }

    return { valid: true };
};

module.exports = {
    generateSecretKey,
    generateGateQrToken,
    verifyGateQrToken,
};
