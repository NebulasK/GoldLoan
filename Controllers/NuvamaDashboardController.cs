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


		[HttpGet]
		public JsonResult GetNuvamaDashboardCount(string clientCode)
		{
			string conStr = _configuration.GetConnectionString("CAMSConnection");

			using (SqlConnection con = new SqlConnection(conStr))
			using (SqlCommand cmd = new SqlCommand("NuvamaDashBoard_Block_Count", con))
			{
				cmd.CommandType = CommandType.StoredProcedure;
				cmd.Parameters.AddWithValue("@Client_site", clientCode);

				con.Open();

				var result = cmd.ExecuteScalar()?.ToString();

				var data = result.Split('|');

				return Json(new
				{
					totalSites = data[0],
					dvrOnline = data[1],
					dvrOffline = data[2],
					totalFireSites = data[3],
					fireOnline = data[4],
					fireOffline = data[5],
					totalAccessSites = data[6],
					accessOnline = data[7],
					accessOffline = data[8]
				});
			}
		}

	}
}
