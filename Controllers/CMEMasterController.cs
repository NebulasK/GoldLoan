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
            ViewBag.ClientList = _clientService.GetClients();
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
        public IActionResult UpdateCMEMaster(string Comments, string TYPE, string IsActive, int editUserCode)
        {
            try
            {
                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    con.Open();

                    // Insert or Update
                    string query = @"Update Client_Master Set ClientWorkstationIPs=@ipaddress Where Client_Name = @ClientId";

                    using (SqlCommand cmd = new SqlCommand(query, con))
                    {
                        cmd.Parameters.AddWithValue("@Comments", Comments);
                        cmd.Parameters.AddWithValue("@TYPE", TYPE);
                        cmd.Parameters.AddWithValue("@IsActive", IsActive);

                        if (editUserCode != 0)
                        {
                            cmd.Parameters.AddWithValue("@SrNo", editUserCode);
                        }

                        int rowsAffected = cmd.ExecuteNonQuery();

                        if (rowsAffected > 0)
                        {
                            return Ok(new
                            {
                                success = true,
                                message = "CME updated successfully."
                            });
                        }
                        else
                        {
                            return Ok(new
                            {
                                success = false,
                                message = "No record was affected."
                            });
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }
    }
}
