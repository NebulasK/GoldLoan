using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
	public class TicketViewReportController : Controller
	{
		private readonly ClientService _clientService;
		private readonly IConfiguration _configuration;

		public TicketViewReportController(ClientService clientService, IConfiguration configuration)
		{
			_clientService = clientService;
			_configuration = configuration;
		}
		public IActionResult TicketViewReport()
		{
			ViewBag.ClientList = _clientService.GetClients();
			return View("~/Views/Reports/TicketViewReport.cshtml");
		}
	}
}