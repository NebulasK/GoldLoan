using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;
using System.Security.Claims;
using System.Security.Cryptography;

namespace ICMS.Controllers
{
	public class PanelCommunicationController : Controller
	{

		private readonly ClientService _clientService;
		private readonly IConfiguration _configuration;

		public PanelCommunicationController(ClientService clientService, IConfiguration configuration)
		{
			_clientService = clientService;
			_configuration = configuration;
		}

		public IActionResult PanelCommunication()
		{
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
			return View("~/Views/DashBoard/PanelCommunication.cshtml");
		}



		[HttpGet]
		public JsonResult GetPanelList(string clientSite)
		{
			var data = new List<object>();

			string query = @"select SrNo, SiteName,DVR_IP,Panel_ID,Panel_IP ,Branch_Code,ActiveCameras as  NoofCamera from Panels where  CLIENT_SITE=@ClientSite order by SiteName";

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
								PANELID = rdr["Panel_ID"].ToString(),
								SRNO = rdr["Srno"].ToString()
							});
						}
					}
				}
			}

			return Json(data);
		}


		[HttpGet]
		public JsonResult GetPanelInfo(int SRNO,string CLIENTSITE)
		{
			var data = new List<object>();

			using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
			{
				using (SqlCommand cmd = new SqlCommand("LoadPanelInfo", con))
				{
					cmd.CommandType = CommandType.StoredProcedure;
					cmd.Parameters.AddWithValue("@PanelSrNo", SRNO);
					cmd.Parameters.AddWithValue("@Client_site", CLIENTSITE);

					con.Open();

					SqlDataReader rdr = cmd.ExecuteReader();

					while (rdr.Read())
					{
						data.Add(new
						{
							ADDRESS = rdr["Address"].ToString(),
							PANELID = rdr["Panel_ID"].ToString(),
							PANELIP = rdr["Panel_IP"].ToString(),
							PANELPORT = rdr["Panel Port"].ToString(),
							PANELMAKE = rdr["PanelMake"].ToString(),
							PANELMACID = rdr["PanelMacId1"].ToString(),
							PANELMODEL = rdr["PanelModel"].ToString(),
							PANELTYPE = rdr["Panel Type"].ToString(),
							PANELVERSION = rdr["PanelVersion1"].ToString(),
							PANELCURRENTIP = rdr["Panel_IP"].ToString(),
							PANELALTERNATEIP = rdr["Alternate_Panel_IP"].ToString(),
							PANELSTATUS = rdr["Panel_Status"].ToString()
						});
					}
				}
			}

			return Json(data);
		}


		[HttpGet]
		public JsonResult GetPanelCommunicationData(string fromDate, string toDate, string panelid,string clientName)
		{
			var data = new List<object>();

			using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
			{
				using (SqlCommand cmd = new SqlCommand("LoadTRNPanelLog", con))
				{
					cmd.CommandType = CommandType.StoredProcedure;
					cmd.CommandTimeout = 300; // 5 minutes
					cmd.Parameters.AddWithValue("@StartDate", fromDate);
					cmd.Parameters.AddWithValue("@EndDate", toDate);
					cmd.Parameters.AddWithValue("@PanelID", panelid);
					cmd.Parameters.AddWithValue("@Client_site", clientName);
					

					con.Open();

					SqlDataReader rdr = cmd.ExecuteReader();

					while (rdr.Read())
					{
						data.Add(new

						{
							SRNO = rdr["SrNo1"].ToString(),
							MSGF = rdr["MessageFrom"].ToString(),
							TYPE = rdr["Type"].ToString(),
							ZONE = rdr["ZoneNo"].ToString(),
							MACID = rdr["MacID"].ToString(),
							PANELIP = rdr["PanelIP"].ToString(),
							MRD = rdr["MessageReceivedDate1"].ToString(),
							MESSAGE = rdr["Message"].ToString(),
							PANELMODEL = rdr["PanelModel"].ToString(),
							MDT = rdr["MessageDateTime1"].ToString(),
							ALARAMCODE = rdr["Alarm_Code"].ToString(),
							ALARMDESC = rdr["Alarm_Desc"].ToString(),
							RPORT = rdr["Receive_port"].ToString()
						});
					}
				}
			}

			return Json(data);
		}

	}
}
