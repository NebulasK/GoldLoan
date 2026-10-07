using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
	public class PanelHeartBeatReportController : Controller
	{
		private readonly ClientService _clientService;
		private readonly IConfiguration _configuration;

		public PanelHeartBeatReportController(ClientService clientService, IConfiguration configuration)
		{
			_clientService = clientService;
			_configuration = configuration;
		}
		public IActionResult PanelHeartBeatReport()
		{
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
			return View("~/Views/Reports/PanelHeartBeatReport.cshtml");
		}


		[HttpGet]
		public JsonResult GetLoadPanelHeartBeatReportData(string clientCode)
		{
			var data = new List<object>();

			using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
			{
				using (SqlCommand cmd = new SqlCommand("LoadPanelHeartBeatReport", con))
				{
					cmd.CommandType = CommandType.StoredProcedure;
					cmd.Parameters.AddWithValue("@Client_site", clientCode);
					con.Open();
					SqlDataReader rdr = cmd.ExecuteReader();

					while (rdr.Read())
					{
						data.Add(new
						{
							Panel_ID = rdr["panel_ID"].ToString(),
							Client_Site = rdr["client_Site"].ToString(),
							ATM1ID = rdr["atM1ID"].ToString(),
							DVR_IP = rdr["dvR_IP"].ToString(),
							SiteName = rdr["siteName"].ToString(),
							city = rdr["city"].ToString(),
							StateName = rdr["stateName"].ToString(),
							strSTATUS = rdr["strSTATUS"].ToString(),
							Last_Updated1 = rdr["last_Updated1"].ToString(),
							PanelType = rdr["panelType"].ToString(),
							CurrentDate = rdr["currentDate"].ToString(),
						});
					}
				}
			}

			return Json(data);
		}

	}
}
