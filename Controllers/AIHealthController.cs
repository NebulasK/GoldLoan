using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
	public class AIHealthController : Controller
	{

		private readonly ClientService _clientService;
		private readonly IConfiguration _configuration;

		public AIHealthController(ClientService clientService, IConfiguration configuration)
		{
			_clientService = clientService;
			_configuration = configuration;
		}
		public IActionResult AIHealth()
		{
			ViewBag.ClientList = _clientService.GetClients();
			return View("~/Views/Views/AIHealth.cshtml");
		}
	}
}
