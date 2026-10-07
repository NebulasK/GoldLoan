using DocumentFormat.OpenXml.Drawing.Charts;
using DocumentFormat.OpenXml.Spreadsheet;
using ICMS.Filters;
using ICMS.Services;
using ITfoxtec.Identity.Saml2;
using ITfoxtec.Identity.Saml2.MvcCore.Configuration;
using Microsoft.AspNetCore.Mvc;
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

// ============================================================
// KESTREL SERVER HEADER
// ============================================================
// Prevent Kestrel from adding:
// Server: Kestrel
builder.WebHost.ConfigureKestrel(options =>{    options.AddServerHeader = false;});

// ============================================================
// MVC
// ============================================================
builder.Services.AddControllersWithViews(options =>{    options.Filters.Add<ActivityLogFilter>();});

// ============================================================
// SESSION
// ============================================================
// Required for:
// HttpContext.Session.SetString("UserId", userId.ToString());
// HttpContext.Session.GetString("UserId");
builder.Services.AddDistributedMemoryCache();

builder.Services.AddSession(options =>
{
    // Session timeout
    options.IdleTimeout = TimeSpan.FromMinutes(30);

    // Prevent JavaScript from accessing the session cookie
    options.Cookie.HttpOnly = true;

    // Required for session to work even when consent is not configured
    options.Cookie.IsEssential = true;

    // Session cookie name
    options.Cookie.Name = ".ICMS.Session";

    // Cookie is only sent over HTTPS
    options.Cookie.SecurePolicy = CookieSecurePolicy.Always;

    // Prevent cross-site request forgery through the session cookie
    options.Cookie.SameSite = SameSiteMode.Lax;
});

// ============================================================
// SAML
// ============================================================
builder.Services.AddSaml2();

builder.Services.AddSingleton(sp =>
{
    var config = new Saml2Configuration();

    config.Issuer =        builder.Configuration["Saml2:Issuer"];

    config.SingleSignOnDestination =        new Uri(            builder.Configuration[                "Saml2:SingleSignOnDestination"]);

    config.SingleLogoutDestination =        new Uri(            builder.Configuration[                "Saml2:SingleLogoutDestination"]);

    return config;
});

builder.Services.Configure<Saml2Configuration>(
    builder.Configuration.GetSection("Saml2"));

// ============================================================
// APPLICATION SERVICES
// ============================================================
builder.Services.AddScoped<ClientService>();
builder.Services.AddScoped<ActivityLogger>();
builder.Services.AddSingleton<Aes256DecryptionService>();

// ============================================================
// AUTH TOKEN SERVICE
// ============================================================
builder.Services.AddSingleton<AuthTokenService>();
builder.Services.AddSingleton<EncryptionService>();

// ============================================================
// RATE LIMITING - BRUTE FORCE PROTECTION
// ============================================================
// HTTP 429 when rate limit is exceeded
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode =
        StatusCodes.Status429TooManyRequests;

    // ========================================================
    // LOGIN RATE LIMIT
    // ========================================================
    options.AddPolicy("LoginRateLimit", httpContext =>
    {
        string ipAddress =            httpContext.Connection.RemoteIpAddress?.ToString()            ?? "unknown";

        return RateLimitPartition.GetFixedWindowLimiter(            ipAddress,            _ => new FixedWindowRateLimiterOptions
            {
                // Maximum 10 login requests
                PermitLimit = 10,

                // Per 1 minute
                Window = TimeSpan.FromMinutes(1),

                // Do not queue
                QueueLimit = 0,

                // Automatically replenish
                AutoReplenishment = true
            });
    });
});

// ============================================================
// BUILD
// ============================================================
var app = builder.Build();

// ============================================================
// ERROR HANDLING
// ============================================================
if (!app.Environment.IsDevelopment())
{
    // Generic production error page
    app.UseExceptionHandler("/Home/Error");

    // HSTS
    app.UseHsts();
}

// ============================================================
// HTTPS
// ============================================================
app.UseHttpsRedirection();

// ============================================================
// SECURITY HEADERS
// ============================================================
app.Use(async (context, next) =>
{
    // ========================================================
    // SERVER BANNER DISCLOSURE
    // ========================================================

    // Remove ASP.NET/IIS informational headers
    context.Response.Headers.Remove("Server");
    context.Response.Headers.Remove("X-Powered-By");

    // ========================================================
    // X-CONTENT-TYPE-OPTIONS
    // ========================================================
    context.Response.Headers["X-Content-Type-Options"] =        "nosniff";

    // ========================================================
    // X-FRAME-OPTIONS
    // ========================================================
    context.Response.Headers["X-Frame-Options"] =        "SAMEORIGIN";

    // ========================================================
    // REFERRER-POLICY
    // ========================================================
    context.Response.Headers["Referrer-Policy"] =        "strict-origin-when-cross-origin";

    // ========================================================
    // PERMISSIONS-POLICY
    // ========================================================
    context.Response.Headers["Permissions-Policy"] =        "camera=(), " +        "microphone=(), " +        "geolocation=()";

    // ========================================================
    // CONTENT SECURITY POLICY
    // ========================================================

    string connectSrc;

    if (app.Environment.IsDevelopment())
    {
        // ----------------------------------------------------
        // DEVELOPMENT ONLY
        //
        // Visual Studio Browser Link
        // ASP.NET Core Browser Refresh
        // Hot Reload
        // Bootstrap source maps
        // ----------------------------------------------------
        connectSrc =            "connect-src 'self' " +            "https://cdn.jsdelivr.net " +            "http://localhost:* " +            "https://localhost:* " +            "ws://localhost:* " +            "wss://localhost:*; ";
    }
    else
    {
        // ----------------------------------------------------
        // PRODUCTION
        // ----------------------------------------------------
        connectSrc =            "connect-src 'self'; ";
    }

    // ========================================================
    // CONTENT SECURITY POLICY
    // ========================================================
    context.Response.Headers["Content-Security-Policy"] =        "default-src 'self'; " +

        // ====================================================
        // JAVASCRIPT
        // ====================================================
        "script-src 'self' " +        "'unsafe-inline' " +        "'unsafe-eval' " +        "https://code.jquery.com " +        "https://cdn.jsdelivr.net " +        "https://cdn.datatables.net; " +

        // ====================================================
        // CSS
        // ====================================================
        "style-src 'self' " +        "'unsafe-inline' " +        "https://cdn.jsdelivr.net " +        "https://cdn.datatables.net; " +

        // ====================================================
        // IMAGES
        // ====================================================
        "img-src 'self' " +        "data: " +        "blob:; " +

        // ====================================================
        // FONTS
        // ====================================================
        "font-src 'self' " +        "data: " +        "https://cdn.jsdelivr.net " +        "https://cdn.datatables.net; " +

        // ====================================================
        // AJAX / API / WEBSOCKET / BROWSER LINK
        // ====================================================
        connectSrc +

        // ====================================================
        // FRAME PROTECTION
        // ====================================================
        "frame-ancestors 'self';";

    await next();
});

// ============================================================
// STATIC FILES
// ============================================================
app.UseStaticFiles();

// ============================================================
// ROUTING
// ============================================================
app.UseRouting();

// ============================================================
// SESSION
// ============================================================
// IMPORTANT:
// This must be before the request reaches your controllers.
app.UseSession();

// ============================================================
// RATE LIMITING
// ============================================================
app.UseRateLimiter();

// ============================================================
// AUTHORIZATION
// ============================================================
app.UseAuthorization();

// ============================================================
// DEFAULT ROUTE
// ============================================================
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Account}/{action=Login}/{id?}");

// ============================================================
// RUN
// ============================================================
app.Run();
