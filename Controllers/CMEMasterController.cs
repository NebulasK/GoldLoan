using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class CMEMasterController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public CMEMasterController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult CMEMaster()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Configuration/CMEMaster.cshtml");
        }

        [HttpGet]
        public JsonResult CMEIP(string clientId)
        {
            var data = new List<object>();
            string query = @"select PC_Name,IP_Address,Client_Name,ADPIR from CMEIPMaster where Client_Name =  @ClientId order by PC_Name asc";
            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@ClientId", clientId);
                    con.Open();
                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                PCNAME = rdr["PC_Name"].ToString(),
                                IPADDRESS = rdr["IP_Address"].ToString(),
                                CLIENTNAME = rdr["Client_Name"].ToString(),
                                ADPIR = rdr["ADPIR"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult IPAddressDetails(string clientId)
        {
            var data = new List<object>();
            string query = @"SELECT distinct Client_Name,ClientWorkstationIPs = STUFF((SELECT N'|' + ClientWorkstationIPs ,PC_Name FROM (select ClientWorkstationIPs,CMEIPMaster.Client_Name as Client,PC_Name from CMEIPMaster inner join Client_Master on Client_Master.CLIENT_NAME=CMEIPMaster.Client_Name where CMEIPMaster.Client_Name=@ClientId)t FOR XML PATH(''), TYPE).value(N'./text()[1]', N'nvarchar(max)'), 1, 1, N'')from CMEIPMaster where CMEIPMaster.Client_Name= @ClientId";
            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@ClientId", clientId);
                    con.Open();
                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                CLIENTNAME = rdr["Client_Name"].ToString(),
                                CLIENTWORKSTATIONIPS = rdr["ClientWorkstationIPs"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult PIRIPAddressDetails(string clientId)
        {
            var data = new List<object>();
            string query = @"SELECT distinct Client_Name,ClientWorkstationIPs = STUFF((SELECT N'|' + ClientMotionIps ,PC_Name FROM (select ClientMotionIps,CMEIPMaster.Client_Name as Client,PC_Name from CMEIPMaster inner join Client_Master on Client_Master.CLIENT_NAME=CMEIPMaster.Client_Name where CMEIPMaster.Client_Name=@ClientId)t FOR XML PATH(''), TYPE).value(N'./text()[1]', N'nvarchar(max)'), 1, 1, N'')from CMEIPMaster where CMEIPMaster.Client_Name= @ClientId";
            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@ClientId", clientId);
                    con.Open();
                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                CLIENTNAME = rdr["Client_Name"].ToString(),
                                CLIENTWORKSTATIONIPS = rdr["ClientWorkstationIPs"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult SupervisorIPAddressDetails()
        {
            var data = new List<object>();
            string query = @"SELECT distinct Client_Name,ClientWorkstationIPs = STUFF((SELECT N'|' + SupervisorIP ,PC_Name FROM (select SupervisorIP,CMEIPMaster.Client_Name as Client,PC_Name from CMEIPMaster inner join Client_Master on Client_Master.CLIENT_NAME=CMEIPMaster.Client_Name)t FOR XML PATH(''), TYPE).value(N'./text()[1]', N'nvarchar(max)'), 1, 1, N'')from CMEIPMaster where CMEIPMaster.Client_Name= 'All'";
            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    con.Open();
                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                CLIENTNAME = rdr["Client_Name"].ToString(),
                                CLIENTWORKSTATIONIPS = rdr["ClientWorkstationIPs"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        // Update CME Master

        [HttpPost]
        public IActionResult UpdateCMEMaster(string ClientId, string ipaddress, string Status, string UserName)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(ClientId))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "ClientId is required."
                    });
                }

                if (string.IsNullOrWhiteSpace(ipaddress))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "IP address is required."
                    });
                }

                if (string.IsNullOrWhiteSpace(Status))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Status is required."
                    });
                }

                if (string.IsNullOrWhiteSpace(UserName))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "UserName is required."
                    });
                }

                string columnName;
                string activityQuery;
                string clientId = ClientId.Trim();
                string ip = ipaddress.Trim();
                string status = Status.Trim().ToUpperInvariant();

                switch (status)
                {
                    case "AD":
                        columnName = "ClientWorkstationIPs";
                        break;

                    case "PIR":
                        columnName = "ClientMotionIps";
                        break;

                    case "SUPERVISOR":
                        columnName = "SupervisorIP";
                        break;

                    default:
                        return BadRequest(new
                        {
                            success = false,
                            message = "Invalid status. Allowed values: AD, PIR, SUPERVISOR."
                        });
                }

                // Actual SQL statement stored in the Activity log.
                // Escape single quotes to keep the logged SQL readable and valid.
                activityQuery = "Update Client_Master Set " + columnName + " = '" + ip.Replace("'", "''") + "' Where Client_Name = '" + clientId.Replace("'", "''") + "'";
                string updateQuery = "UPDATE Client_Master SET " + columnName + " = @ipaddress WHERE Client_Name = @ClientId";
                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    con.Open();
                    using (SqlTransaction transaction = con.BeginTransaction())
                    {
                        try
                        {
                            int rowsAffected;
                            using (SqlCommand cmd = new SqlCommand(updateQuery, con, transaction))
                            {
                                cmd.Parameters.Add("@ClientId", SqlDbType.VarChar, 200).Value = clientId;
                                cmd.Parameters.Add("@ipaddress", SqlDbType.VarChar, 500).Value = ip;
                                rowsAffected = cmd.ExecuteNonQuery();
                            }

                            if (rowsAffected <= 0)
                            {
                                transaction.Rollback();
                                return NotFound(new
                                {
                                    success = false,
                                    message = "No matching client record was found."
                                });
                            }
                            string logQuery = @"INSERT INTO dbo.TRN_CMEMasterLogs (EntryDate, UserName, Activity, Status, PageName, ActivityType ) VALUES ( GETDATE(), @UserName, @Activity, @Status, @PageName, @ActivityType )";
                            using (SqlCommand cmd1 = new SqlCommand(logQuery, con, transaction))
                            {
                                cmd1.Parameters.Add("@UserName", SqlDbType.VarChar, 200).Value = UserName.Trim();
                                // Store the actual UPDATE statement in Activity.
                                cmd1.Parameters.Add("@Activity", SqlDbType.VarChar, 500).Value = activityQuery;
                                cmd1.Parameters.Add("@Status", SqlDbType.VarChar, 50).Value = Status.Trim();
                                cmd1.Parameters.Add("@PageName", SqlDbType.VarChar, 100).Value = "CMEMaster.cshtml";
                                cmd1.Parameters.Add("@ActivityType", SqlDbType.VarChar, 50).Value = "Update";
                                cmd1.ExecuteNonQuery();
                            }
                            transaction.Commit();
                            return Ok(new
                            {
                                success = true,
                                message = "CME updated successfully."
                            });
                        }
                        catch
                        {
                            transaction.Rollback();
                            throw;
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                // Log ex server-side if required.
                return StatusCode(500, new
                {
                    success = false,
                    message = "An error occurred while updating CME master."
                });
            }
        }
    }
}
