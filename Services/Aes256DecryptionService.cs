using System.Security.Cryptography;
using System.Text;

namespace ICMS.Services
{
    public class Aes256DecryptionService
    {
        private const string Magic = "FCU1";
        private const int IvSize = 16;
        private const int HmacSize = 32;

        private readonly byte[] _key;

        public Aes256DecryptionService(IConfiguration configuration)
        {
            _key = Convert.FromBase64String(configuration["Encryption:Key"]);

            if (_key.Length != 32)
                throw new Exception("Encryption key must be 32 bytes.");
        }

        private byte[] CreateHmacKey()
        {
            using var h = new HMACSHA256(_key);

            return h.ComputeHash(
                Encoding.UTF8.GetBytes("FootageCloudUploader-HMAC-v1"));
        }

        public async Task<MemoryStream> DecryptAsync(Stream encryptedStream)
        {
            using var input = new MemoryStream();
            await encryptedStream.CopyToAsync(input);

            byte[] fileBytes = input.ToArray();

            if (fileBytes.Length < 4 + IvSize + HmacSize)
                throw new CryptographicException("Invalid encrypted file.");

            // Header
            string magic = Encoding.ASCII.GetString(fileBytes, 0, 4);

            if (magic != Magic)
                throw new CryptographicException("Invalid file header.");

            // IV
            byte[] iv = new byte[IvSize];
            Buffer.BlockCopy(fileBytes, 4, iv, 0, IvSize);

            int cipherOffset = 4 + IvSize;
            int cipherLength = fileBytes.Length - cipherOffset - HmacSize;

            // Verify HMAC
            byte[] expectedHmac = new byte[HmacSize];
            Buffer.BlockCopy(fileBytes, fileBytes.Length - HmacSize, expectedHmac, 0, HmacSize);

            byte[] hmacKey = CreateHmacKey();

            using (var hmac = new HMACSHA256(hmacKey))
            {
                byte[] actual = hmac.ComputeHash(fileBytes, 0, fileBytes.Length - HmacSize);

                if (!actual.SequenceEqual(expectedHmac))
                    throw new CryptographicException("HMAC verification failed.");
            }

            using var aes = Aes.Create();

            aes.Key = _key;
            aes.IV = iv;
            aes.Mode = CipherMode.CBC;
            aes.Padding = PaddingMode.PKCS7;

            var output = new MemoryStream();

            using (var cipherStream = new MemoryStream(fileBytes, cipherOffset, cipherLength))
            using (var crypto = new CryptoStream(cipherStream, aes.CreateDecryptor(), CryptoStreamMode.Read))
            {
                await crypto.CopyToAsync(output);
            }

            output.Position = 0;

            return output;
        }
    }
}