using ICMS.Services;
using Microsoft.AspNetCore.Mvc;

namespace ICMS.Controllers
{
    public class CMEDashboardController : Controller
    {
        private readonly IConfiguration _configuration;

        public CMEDashboardController( IConfiguration configuration)
        {
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult CMEDashboard()
        {
            return View("~/Views/CMEDashboard/CMEDashboard.cshtml");
        }

    }
}
