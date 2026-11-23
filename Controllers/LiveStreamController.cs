using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Data;
using System.Data.SqlClient;
using System.Net;

namespace ICMS.Controllers
{
    public class LiveStreamController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;
        private readonly IWebHostEnvironment _environment;

        public LiveStreamController(ClientService clientService, IConfiguration configuration, IWebHostEnvironment environment)
        {
            _clientService = clientService;
            _configuration = configuration;
            _environment = environment;
        }

        // List Page Routing
        public IActionResult LiveStream()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Views/LiveStream.cshtml");
        }



    }
}
