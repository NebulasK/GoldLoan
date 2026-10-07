using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
	public class SiteDownReportController : Controller
	{

		private readonly ClientService _clientService;
		private readonly IConfiguration _configuration;
		public SiteDownReportController(ClientService clientService, IConfiguration configuration)
		{
			_clientService = clientService;
			_configuration = configuration;
		}
		public IActionResult SiteDownReport()
		{
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
			return View("~/Views/Reports/SiteDownReport.cshtml");
		}

		[HttpGet]
		public JsonResult GetSiteDownReportCountData(string clientCode)
		{
			string conStr = _configuration.GetConnectionString("CAMSConnection");

			using (SqlConnection con = new SqlConnection(conStr))
			using (SqlCommand cmd = new SqlCommand("SiteDownReport_Block_Count", con))
			{
				cmd.CommandType = CommandType.StoredProcedure;
				cmd.Parameters.AddWithValue("@Client_site", clientCode);

				con.Open();

				var result = cmd.ExecuteScalar()?.ToString();

				var data = result.Split('|');

				return Json(new
				{
					dvrOnline = data[0],
					dvrOffline = data[1],
					panelOnline = data[2],
					panelOffline = data[3]
				});
			}
		}


		[HttpGet]
		public JsonResult SiteDownReportData(string clientCode)
		{
			var data = new List<object>();

			using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("HealthConnection")))
			{
				using (SqlCommand cmd = new SqlCommand("GetSiteDownReport", con))
				{
					cmd.CommandType = CommandType.StoredProcedure;
					cmd.Parameters.AddWithValue("@Client_site", clientCode);
					con.Open();
					SqlDataReader rdr = cmd.ExecuteReader();

					while (rdr.Read())
					{
						data.Add(new
						{
							ID = rdr["id"].ToString(),
							Client_Site = rdr["client_Site"].ToString(),
							Panel_ID = rdr["panel_ID"].ToString(),
							ATMID = rdr["atmid"].ToString(),
							Address = rdr["address"].ToString(),
							STATE = rdr["state"].ToString(),
							city = rdr["city"].ToString(),
							Panel_IP = rdr["panel_IP"].ToString(),
							Last_Panel_Success = rdr["last_Panel_Success"].ToString(),
							PanelStatus = rdr["panelStatus"].ToString()
						});
					}
				}
			}

			return Json(data);
		}
	}
}
