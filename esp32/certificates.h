/*
 * Medipot ESP32 — AWS IoT Core Certificates
 * 
 * Replace the placeholder text below with your actual certificates.
 * 
 * How to get these:
 * 1. Run: aws iot create-keys-and-certificate --set-as-active \
 *           --certificate-pem-outfile esp32-certificate.pem.crt \
 *           --public-key-outfile esp32-public.pem.key \
 *           --private-key-outfile esp32-private.pem.key
 * 
 * 2. Download Amazon Root CA from:
 *    https://www.amazontrust.com/repository/AmazonRootCA1.pem
 * 
 * 3. Paste the contents into the strings below.
 */

#ifndef CERTIFICATES_H
#define CERTIFICATES_H

// ─── Amazon Root CA 1 ───
// Download from: https://www.amazontrust.com/repository/AmazonRootCA1.pem
static const char AWS_ROOT_CA[] PROGMEM = R"EOF(
-----BEGIN CERTIFICATE-----
PASTE_YOUR_AMAZON_ROOT_CA1_HERE
-----END CERTIFICATE-----
)EOF";

// ─── Device Certificate ───
// File: esp32-certificate.pem.crt
static const char DEVICE_CERT[] PROGMEM = R"EOF(
-----BEGIN CERTIFICATE-----
PASTE_YOUR_DEVICE_CERTIFICATE_HERE
-----END CERTIFICATE-----
)EOF";

// ─── Device Private Key ───
// File: esp32-private.pem.key
static const char DEVICE_PRIVATE_KEY[] PROGMEM = R"EOF(
-----BEGIN RSA PRIVATE KEY-----
PASTE_YOUR_DEVICE_PRIVATE_KEY_HERE
-----END RSA PRIVATE KEY-----
)EOF";

#endif // CERTIFICATES_H
