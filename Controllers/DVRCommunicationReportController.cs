using DocumentFormat.OpenXml.Spreadsheet;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;


namespace ICMS.Controllers
{
	public class DVRCommunicationReportController : Controller
	{
		private readonly ClientService _clientService;
		private readonly IConfiguration _configuration;

		public DVRCommunicationReportController(ClientService clientService, IConfiguration configuration)
		{
			_clientService = clientService;
			_configuration = configuration;
		}
		public IActionResult DVRCommunicationReport()
		{
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
			return View("~/Views/Reports/DVRCommunicationReport.cshtml");
		}

		[HttpGet]
		public JsonResult GetATMList(string clientSite)
		{
			var data = new List<object>();

			string query = @"SELECT SrNo,[ATM 1 ID] AS Branch_Code FROM Panels WHERE (Branch_Code !=null or Branch_Code!='') and CLIENT_SITE = @ClientSite";

			using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
			{
				using (SqlCommand cmd = new SqlCommand(query, con))
				{
					cmd.CommandType = CommandType.Text;
					cmd.Parameters.AddWithValue("@ClientSite", clientSite);

					con.Open();

					using (SqlDataReader rdr = cmd.ExecuteReader())
					{
						while (rdr.Read())
						{
							data.Add(new
							{
								SrNo = rdr["SrNo"].ToString(),
								Branch_Code = rdr["Branch_Code"].ToString()
							});
						}
					}
				}
			}

			return Json(data);
		}

		[HttpGet]
		public JsonResult GetSiteNameList(string clientSite)
		{
			var data = new List<object>();

			string query = @"select * from Panels where  CLIENT_SITE = @ClientSite";

			using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
			{
				using (SqlCommand cmd = new SqlCommand(query, con))
				{
					cmd.CommandType = CommandType.Text;
					cmd.Parameters.AddWithValue("@ClientSite", clientSite);

					con.Open();

					using (SqlDataReader rdr = cmd.ExecuteReader())
					{
						while (rdr.Read())
						{
							data.Add(new
							{
								SrNo = rdr["SrNo"].ToString(),
								SiteName = rdr["SiteName"].ToString()
							});
						}
					}
				}
			}

			return Json(data);
		}

		[HttpGet]
		public JsonResult GetDVRList(int SrNo)
		{
			var data = new List<object>();

			string query = @"select *,PD.DVR_IP+'_'+ convert(nvarchar(20),PD.DVR_Port)+'_' + convert(nvarchar(20),PanelSrNo) as dvrip_port_PanelSrNo,PD.DVR_IP +'_'+ convert(nvarchar(20),PD.DVR_Port)+'_'+convert(nvarchar(20),PD.NoOfCamera) as dvrip_port_Cam from PanelDVRDetails PD left outer join panels  p on p.srno= PD.PanelSrNo where PanelSrNo  = @SrNo ";

			using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
			{
				using (SqlCommand cmd = new SqlCommand(query, con))
				{
					cmd.CommandType = CommandType.Text;
					cmd.Parameters.AddWithValue("@SrNo", SrNo);

					con.Open();

					using (SqlDataReader rdr = cmd.ExecuteReader())
					{
						while (rdr.Read())
						{
							data.Add(new
							{
								dvrip_port_PanelSrNo = rdr["dvrip_port_PanelSrNo"].ToString(),
								DVR_Name = rdr["DVR_Name"].ToString()
							});
						}
					}
				}
			}

			return Json(data);
		}

		[HttpGet]
		public JsonResult GetDVRCommunicationData(string fromDate, string toDate, string panelsrno, string dvrip, string dvrport)
		{
			var data = new List<object>();

			using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("HealthConnection")))
			{
				using (SqlCommand cmd = new SqlCommand("LoadDvrLogsExport_IPPort", con))
				{
					cmd.CommandType = CommandType.StoredProcedure;
					cmd.CommandTimeout = 300; // 5 minutes
					cmd.Parameters.AddWithValue("@StartDate", fromDate);
					cmd.Parameters.AddWithValue("@EndDate", toDate);
					cmd.Parameters.AddWithValue("@PanelSrNo", panelsrno);
					cmd.Parameters.AddWithValue("@DVRIP", dvrip);
					cmd.Parameters.AddWithValue("@DVRPort", dvrport);

					con.Open();

					SqlDataReader rdr = cmd.ExecuteReader();

					while (rdr.Read())
					{
						data.Add(new
						{
							ID = rdr["id"].ToString(),
							ScanDateTime1 = rdr["scanDateTime1"].ToString(),
							Branch_Code = rdr["branch_Code"].ToString(),
							SiteName = rdr["siteName"].ToString(),
							PanelStatus = rdr["panelStatus"].ToString(),
							DVRStatus = rdr["dvrStatus"].ToString()
						});
					}
				}
			}

			return Json(data);
		}

	}
}
