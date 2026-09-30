using Microsoft.Extensions.Configuration;
using System;
using System.IO;
using System.Security.Cryptography;
using System.Text;
using System.Net;

namespace ICMS.Services
{
    public class EncryptionService
    {
        private readonly string _secret;

        public EncryptionService(IConfiguration configuration)
        {
            _secret = configuration["EncryptionKey"];

            if (string.IsNullOrWhiteSpace(_secret))
            {
                throw new Exception(
                    "EncryptionKey is missing in appsettings.json");
            }
        }

        // =====================================================
        // CREATE 256-BIT KEY
        // =====================================================
        private byte[] GetKey()
        {
            using SHA256 sha256 = SHA256.Create();

            return sha256.ComputeHash(
                Encoding.UTF8.GetBytes(_secret));
        }

        // =====================================================
        // ENCRYPT
        // =====================================================
        public string Encrypt(string plainText)
        {
            if (string.IsNullOrEmpty(plainText))
                return string.Empty;

            byte[] key = GetKey();

            using Aes aes = Aes.Create();

            aes.Key = key;
            aes.GenerateIV();

            using MemoryStream memoryStream = new MemoryStream();

            // Store IV at the beginning
            memoryStream.Write(
                aes.IV,
                0,
                aes.IV.Length);

            using CryptoStream cryptoStream =
                new CryptoStream(
                    memoryStream,
                    aes.CreateEncryptor(),
                    CryptoStreamMode.Write);

            byte[] plainBytes =
                Encoding.UTF8.GetBytes(plainText);

            cryptoStream.Write(
                plainBytes,
                0,
                plainBytes.Length);

            cryptoStream.FlushFinalBlock();

            return Convert.ToBase64String(
                memoryStream.ToArray());
        }

        // =====================================================
        // DECRYPT
        // =====================================================
        public string Decrypt(string encryptedText)
        {
            if (string.IsNullOrWhiteSpace(encryptedText))
                return string.Empty;

            try
            {
                // Fix HTML encoded characters such as:
                // &#x2B; -> +
                encryptedText =
                    WebUtility.HtmlDecode(encryptedText);

                // Remove accidental whitespace
                encryptedText =
                    encryptedText.Trim();

                byte[] encryptedBytes =
                    Convert.FromBase64String(encryptedText);

                // IV = 16 bytes for AES
                if (encryptedBytes.Length <= 16)
                {
                    return string.Empty;
                }

                byte[] key = GetKey();

                byte[] iv = new byte[16];

                Array.Copy(
                    encryptedBytes,
                    0,
                    iv,
                    0,
                    16);

                using Aes aes = Aes.Create();

                aes.Key = key;
                aes.IV = iv;

                using MemoryStream memoryStream =
                    new MemoryStream();

                using CryptoStream cryptoStream =
                    new CryptoStream(
                        memoryStream,
                        aes.CreateDecryptor(),
                        CryptoStreamMode.Write);

                cryptoStream.Write(
                    encryptedBytes,
                    16,
                    encryptedBytes.Length - 16);

                cryptoStream.FlushFinalBlock();

                return Encoding.UTF8.GetString(
                    memoryStream.ToArray());
            }
            catch (FormatException)
            {
                // Invalid Base64
                return string.Empty;
            }
            catch (CryptographicException)
            {
                // Wrong key / corrupted ciphertext
                return string.Empty;
            }
            catch
            {
                return string.Empty;
            }
        }
    }
}
