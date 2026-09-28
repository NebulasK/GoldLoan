
using System;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Configuration;

namespace ICMS.Services
{
    public class AuthTokenService
    {
        private readonly IConfiguration _configuration;

        public AuthTokenService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        // ============================================================
        // GENERATE TOKEN
        // ============================================================
        public string GenerateToken(int userId, int roleCode)
        {
            string secret = _configuration["AuthTokenSecret"];

            if (string.IsNullOrWhiteSpace(secret))
            {
                throw new Exception("AuthTokenSecret is not configured in appsettings.json");
            }

            // Token valid for 30 minutes
            long expiryTicks = DateTime.UtcNow.AddMinutes(30).Ticks;

            string data = $"{userId}|{roleCode}|{expiryTicks}";

            using (var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(secret)))
            {
                byte[] hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(data));

                string signature = Convert.ToBase64String(hash);

                string tokenData = data + "|" + signature;

                return Convert.ToBase64String(Encoding.UTF8.GetBytes(tokenData));
            }
        }

        // ============================================================
        // VALIDATE TOKEN
        // ============================================================
        public bool ValidateToken(string token, out int userId, out int roleCode)
        {
            userId = 0;
            roleCode = 0;

            if (string.IsNullOrWhiteSpace(token))
                return false;

            try
            {
                string secret = _configuration["AuthTokenSecret"];

                if (string.IsNullOrWhiteSpace(secret))
                    return false;

                // Decode Base64
                string decodedToken = Encoding.UTF8.GetString(Convert.FromBase64String(token));

                string[] parts = decodedToken.Split('|');

                // Expected:
                // userId | roleCode | expiryTicks | signature
                if (parts.Length != 4)
                    return false;

                // User ID
                if (!int.TryParse(parts[0], out userId))
                {
                    userId = 0;
                    roleCode = 0;
                    return false;
                }

                // Role Code
                if (!int.TryParse(parts[1], out roleCode))
                {
                    userId = 0;
                    roleCode = 0;
                    return false;
                }

                // Expiry
                if (!long.TryParse(parts[2], out long expiryTicks))
                {
                    userId = 0;
                    roleCode = 0;
                    return false;
                }

                DateTime expiry = new DateTime(expiryTicks, DateTimeKind.Utc);

                // Token expired
                if (DateTime.UtcNow > expiry)
                {
                    userId = 0;
                    roleCode = 0;
                    return false;
                }

                string receivedSignature = parts[3];

                string data = $"{userId}|{roleCode}|{expiryTicks}";

                // Calculate signature again
                using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(secret));

                string calculatedSignature = Convert.ToBase64String(hmac.ComputeHash(Encoding.UTF8.GetBytes(data)));

                byte[] receivedBytes = Encoding.UTF8.GetBytes(receivedSignature);

                byte[] calculatedBytes = Encoding.UTF8.GetBytes(calculatedSignature);

                if (receivedBytes.Length != calculatedBytes.Length)
                {
                    userId = 0;
                    roleCode = 0;
                    return false;
                }

                bool valid = CryptographicOperations.FixedTimeEquals(receivedBytes, calculatedBytes);

                if (!valid)
                {
                    userId = 0;
                    roleCode = 0;
                    return false;
                }

                return true;
            }
            catch
            {
                userId = 0;
                roleCode = 0;

                return false;
            }
        }
    }
}

