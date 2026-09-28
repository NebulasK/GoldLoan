
using ICMS.Services;
using Microsoft.AspNetCore.Mvc.Filters;

namespace ICMS.Filters
{
    public class ActivityLogFilter : IActionFilter
    {
        private readonly ActivityLogger _logger;
        private readonly AuthTokenService _tokenService;

        public ActivityLogFilter(ActivityLogger logger, AuthTokenService tokenService)
        {
            _logger = logger;
            _tokenService = tokenService;
        }

        // ============================================================
        // BEFORE ACTION
        // ============================================================
        public void OnActionExecuting(ActionExecutingContext context)
        {
            try
            {
                // ----------------------------------------------------
                // Get token from URL
                // ----------------------------------------------------
                string token = context.HttpContext.Request.Query["token"].ToString();

                // ----------------------------------------------------
                // No token
                // ----------------------------------------------------
                if (string.IsNullOrWhiteSpace(token))
                {
                    return;
                }

                // ----------------------------------------------------
                // Validate token
                // ----------------------------------------------------
                bool valid =
                    _tokenService.ValidateToken(token, out int userId, out int roleCode);

                // ----------------------------------------------------
                // Invalid token
                // ----------------------------------------------------
                if (!valid)
                {
                    return;
                }

                // ----------------------------------------------------
                // Controller
                // ----------------------------------------------------
                string controller = context.RouteData.Values["controller"]?.ToString() ?? "";

                // ----------------------------------------------------
                // Action
                // ----------------------------------------------------
                string action = context.RouteData.Values["action"]?.ToString() ?? "";

                // ----------------------------------------------------
                // URL
                // ----------------------------------------------------
                string pageUrl = context.HttpContext.Request.Path.ToString();

                // ----------------------------------------------------
                // IP
                // ----------------------------------------------------
                string ipAddress = context.HttpContext.Connection.RemoteIpAddress?.ToString() ?? "";

                // ----------------------------------------------------
                // Browser
                // ----------------------------------------------------
                string browserInfo = context.HttpContext.Request.Headers["User-Agent"].ToString();

                // ----------------------------------------------------
                // Save activity
                // ----------------------------------------------------
                _logger.LogActivity(userId, roleCode, "PAGE_VISIT", controller, action, pageUrl, ipAddress, browserInfo);
            }
            catch
            {
                // Do not allow activity logging
                // to break the actual page.
            }
        }

        // ============================================================
        // AFTER ACTION
        // ============================================================
        public void OnActionExecuted(ActionExecutedContext context)
        {
        }
    }
}
