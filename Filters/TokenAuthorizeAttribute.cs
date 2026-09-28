using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace ICMS.Filters
{
    public class TokenAuthorizeAttribute : ActionFilterAttribute
    {
        public override void OnActionExecuting(
            ActionExecutingContext context)
        {
            var tokenService = context.HttpContext.RequestServices.GetRequiredService<AuthTokenService>();

            // Get token from URL
            string token = context.HttpContext.Request.Query["token"].ToString();

            // No token
            if (string.IsNullOrWhiteSpace(token))
            {
                context.Result = new RedirectToActionResult("Login", "Account", null);

                return;
            }

            // Validate token
            bool valid = tokenService.ValidateToken(token, out int userId, out int roleCode);

            // Invalid / expired token
            if (!valid)
            {
                context.Result = new RedirectToActionResult("Login", "Account", null);

                return;
            }

            // Token is valid
            base.OnActionExecuting(context);
        }
    }
}
