using ICMS.Services;
using Microsoft.AspNetCore.Components.Routing;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;
using System.Reflection.Metadata;
using System.Xml.Linq;

namespace ICMS.Controllers
{
    public class EscalationMatrixController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public EscalationMatrixController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        public IActionResult EscalationMatrix()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Configuration/EscalationMatrix.cshtml");
        }


        // Code Page Routing
        public IActionResult EscalationMatrixEditDelete()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Configuration/EscalationMatrixEditDelete.cshtml");
        }

        // Load CLIENT WISE ATM Data

        [HttpGet]
        public JsonResult LoadBranchAsClientwise(string Client_site)
        {
            var data = new List<object>();

            string query = @"select SrNo, SiteName,DVR_IP,DVR_Port,Panel_ID,Panel_IP,[ATM 1 ID] as Branch_Code,NoofCamera,ActiveCameras,IsNull([Contact Number],'') as ContactNumber  from Panels where (Branch_Code != null or Branch_Code !='' ) and UnderMaintainance not in('Dismantle') and CLIENT_SITE=@Client_site order by SiteName";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@Client_site", Client_site);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                SRNO = rdr["SrNo"].ToString(),
                                BRANCHCODE = rdr["Branch_Code"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        // Load CLIENT WISE SITE Data

        [HttpGet]
        public JsonResult LoadSiteComboAsClient(string Client_site)
        {
            var data = new List<object>();

            string query = @"select SrNo, SiteName,DVR_IP,DVR_Port,Panel_ID,Panel_IP,Branch_Code,ActiveCameras,IsNull([Contact Number],'') as ContactNumber, NoofCamera from Panels where  CLIENT_SITE= @Client_site and UnderMaintainance not in('Dismantle') order by SiteName";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@Client_site", Client_site);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                SRNO = rdr["SrNo"].ToString(),
                                SITENAME = rdr["SiteName"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        // Load Type Data

        [HttpGet]
        public JsonResult LoadEscalationType()
        {
            var data = new List<object>();

            string query = @"select * from MST_Escalation order by Type";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.Text;

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                SRNO = rdr["SrNo"].ToString(),
                                TYPE = rdr["Type"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        // Delete

        [HttpGet]
        public JsonResult DeleteEscalation(int SrNo)
        {
            string query = @"DELETE FROM Escalation WHERE SrNo = @SrNo";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@SrNo", SrNo);

                    con.Open();

                    int rowsAffected = cmd.ExecuteNonQuery();

                    return Json(rowsAffected > 0 ? 1 : 0);
                }
            }
        }

        // Load Escalation Data

        [HttpGet]
        public JsonResult getEscalationList(string ClientName, string PanelSrNo, string Type)
        {
            var data = new List<object>();

            string query = @"GetEscalationDetails";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@ClientName", ClientName);
                    cmd.Parameters.AddWithValue("@PanelSrNo", PanelSrNo);
                    cmd.Parameters.AddWithValue("@Type", Type);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                ESCSRNO = rdr["EscSrNo"].ToString(),
                                ESCALATIONNAME = rdr["EscalationName"].ToString(),
                                DESIGNATION = rdr["Designation"].ToString(),
                                MOBILE = rdr["Mobile"].ToString(),
                                LANDLINE = rdr["Landline"].ToString(),
                                EMAIL = rdr["Email"].ToString(),
                                ESCEMAIL = rdr["EscEmail"].ToString(),
                                PRIORITY = rdr["Priority"].ToString(),
                                DURATION = rdr["Duration"].ToString(),
                                INTERVAL = rdr["Interval"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        // Load Escalation Data

        [HttpGet]
        public JsonResult getEscalationData(int SrNo)
        {
            var data = new List<object>();

            string query = @"select Escalation.SrNo, PanelSrNo,[Client Name] as ClientName,[Panel ID] as PanelID, [Escalation Type] as EscalationType, [Escalation Name] as EscalationName,Designation,[Send SMS] as SMS,[Mobile Number] as Mobile, [Send Email] as Email,[Escalation Email] as EscEmail, [Landline Number] as Landline,Priority,Duration, [Repeat Interval] as Interval,PanelSrNo ,MST_Escalation.Type  as Type,Panels.SiteName as SiteName,Panels.Branch_Code as Branch_Code from Escalation left outer join MST_Escalation ON  MST_Escalation.SrNo =Escalation.[Escalation Type] left outer join Panels ON Panels.SrNo = Escalation.PanelSrNo where Escalation.SrNO =@SrNo";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@SrNo", SrNo);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                SRNO = rdr["SrNo"].ToString(),
                                ESCALATIONNAME = rdr["EscalationName"].ToString(),
                                DESIGNATION = rdr["Designation"].ToString(),
                                SMS = rdr["SMS"].ToString(),
                                MOBILE = rdr["Mobile"].ToString(),
                                LANDLINE = rdr["Landline"].ToString(),
                                EMAIL = rdr["Email"].ToString(),
                                ESCEMAIL = rdr["EscEmail"].ToString(),
                                PRIORITY = rdr["Priority"].ToString(),
                                DURATION = rdr["Duration"].ToString(),
                                INTERVAL = rdr["Interval"].ToString(),
                                SITENAME = rdr["SiteName"].ToString(),
                                BRANCHCODE = rdr["Branch_Code"].ToString(),
                                CLIENTNAME = rdr["ClientName"].ToString(),
                                TYPE = rdr["Type"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }


        [HttpPost]
        public JsonResult InsertEscalation(int Code, string ClientName, string PanelSrNo, string Type, string Name, string Designation, string SMS, string Mobile, string Landline, string Email, string EscalationEmail, string Priority, string Duration, string RepeatInterval)
        {
            string data = "0";

            try
            {
                string connectionString = _configuration.GetConnectionString("CAMSConnection");
                using (SqlConnection con = new SqlConnection(connectionString))
                {
                    SqlCommand cmd;

                    if (Code == 0)
                    {
                        cmd = new SqlCommand(@"INSERT INTO Escalation([Client Name],PanelSrNo,[Escalation Type],[Escalation Name],Designation,[Send SMS],[Mobile Number],[Send Email],[Escalation Email],[Landline Number],Priority,Duration,[Repeat Interval]) VALUES (@ClientName,@PanelSrNo,@Type,@Name,@Designation,@SMS,@Mobile,@Email,@EscalationEmail,@Landline,@Priority,@Duration,@RepeatInterval)", con);
                    }
                    else
                    {
                        cmd = new SqlCommand(@"UPDATE Escalation SET [Escalation Name] = @Name, Designation = @Designation,[Send SMS] = @SMS,[Mobile Number] = @Mobile, [Send Email] = @Email, [Escalation Email] = @EscalationEmail, [Landline Number] = @Landline, Priority = @Priority,Duration = @Duration,[Repeat Interval] = @RepeatInterval WHERE SrNo = @Code", con);
                    }
                    cmd.Parameters.AddWithValue("@Code", Code);
                    cmd.Parameters.AddWithValue("@ClientName", ClientName ?? "");
                    cmd.Parameters.AddWithValue("@PanelSrNo", PanelSrNo ?? "");
                    cmd.Parameters.AddWithValue("@Type", Type ?? "");
                    cmd.Parameters.AddWithValue("@Name", Name ?? "");
                    cmd.Parameters.AddWithValue("@Designation", Designation ?? "");
                    cmd.Parameters.AddWithValue("@SMS", SMS ?? "");
                    cmd.Parameters.AddWithValue("@Mobile", Mobile ?? "");
                    cmd.Parameters.AddWithValue("@Landline", Landline ?? "");
                    cmd.Parameters.AddWithValue("@Email", Email ?? "");
                    cmd.Parameters.AddWithValue("@EscalationEmail", EscalationEmail ?? "");
                    cmd.Parameters.AddWithValue("@Priority", Priority ?? "");
                    cmd.Parameters.AddWithValue("@Duration", Duration ?? "");
                    cmd.Parameters.AddWithValue("@RepeatInterval", RepeatInterval ?? "");
                    cmd.CommandType = CommandType.Text;
                    con.Open();
                    int recordsAffected = cmd.ExecuteNonQuery();
                    if (recordsAffected > 0)
                    {
                        data = Code == 0 ? "Data Insert Success." : "Data Update Success.";
                    }
                    else
                    {
                        data = "No record affected.";
                    }
                }

                return Json(new
                {
                    success = true,
                    message = data
                });
            }
            catch (Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = "Error while saving data.",
                    error = ex.Message
                });
            }
        }
    }
}
