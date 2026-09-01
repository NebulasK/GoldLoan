using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Data;
using System.Data.SqlClient;
using System.Net;

namespace ICMS.Controllers
{
	public class PiramalLiveViewController : Controller
	{
		private readonly ClientService _clientService;
		private readonly IConfiguration _configuration;
		private readonly IWebHostEnvironment _environment;
		public PiramalLiveViewController(ClientService clientService, IConfiguration configuration, IWebHostEnvironment environment)
		{
			_clientService = clientService;
			_configuration = configuration;
			_environment = environment;
			_environment = environment;
		}
		public IActionResult PiramalLiveView()
		{
			ViewBag.ClientList = _clientService.GetClients();
			return View("~/Views/Views/PiramalLiveView.cshtml");
		}
	}
}
