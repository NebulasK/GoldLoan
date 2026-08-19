using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;


namespace ICMS.Controllers
{
	public class NuvamaDashboardController : Controller
	{

		private readonly ClientService _clientService;
		private readonly IConfiguration _configuration;

		public NuvamaDashboardController(ClientService clientService, IConfiguration configuration)
		{
			_clientService = clientService;
			_configuration = configuration;
		}
		public IActionResult NuvamaDashboard()
		{
			ViewBag.ClientList = _clientService.GetClients();
			return View("~/Views/Dashboard/NuvamaDashboard.cshtml");
		}

	}
}
