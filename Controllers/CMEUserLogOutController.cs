using ICMS.Comman;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;
using System.Net;
using System.Net.Sockets;
using System.Text;

namespace ICMS.Controllers
{
    public class CMEUserLogOutController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public CMEUserLogOutController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult CMEUserLogOut()
        {
            ViewBag.ClientList = _clientService.GetClients();
            return View("~/Views/Configuration/CMEUserLogOut.cshtml");
        }

        [HttpGet]
        public JsonResult GetLogoutData()
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("ADUserLogout", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.CommandTimeout = 300; // 5 minutes

                    con.Open();

                    SqlDataReader rdr = cmd.ExecuteReader();

                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            SRNO = rdr["Srno"].ToString(),
                            NAME = rdr["Name"].ToString(),
                            LOGINUSER = rdr["Login_User"].ToString(),
                            LOGINSTATUS = rdr["LoginStatus"].ToString(),
                            LOGTIME = rdr["LogTime"].ToString(),
                            LOGINIP = rdr["Login_IP"].ToString(),
                            LOGINPORT = rdr["Login_Port"].ToString()
                        });
                    }
                }
            }

            return Json(data);
        }

        [HttpPost]
        public IActionResult DashADLogout(int code, string ipAddress, int port)
        {
            string message = "";

            Socket socket = null;

            try
            {
                ipAddress = ipAddress.Trim();

                IPAddress ip = IPAddress.Parse(ipAddress);

                socket = new Socket(
                    AddressFamily.InterNetwork,
                    SocketType.Stream,
                    ProtocolType.Tcp);

                socket.Connect(ip, port);

                if (!socket.Connected)
                {
                    return Ok(new
                    {
                        success = false,
                        message = $"Connection Failed For {ipAddress}:{port}"
                    });
                }

                char lineFeed = (char)10;
                char carriageReturn = (char)13;

                string armCmd =
                    "69360046" +
                    Convert.ToChar(34) +
                    "SIA-DCS" +
                    Convert.ToChar(34) +
                    "1953R235070L235070#123456[#123456|SUPADLOGOUT]_23:59:55,11-23-2024$$";

                int bytesSent = socket.Send(
                    Encoding.ASCII.GetBytes(
                        lineFeed + armCmd + carriageReturn));

                if (bytesSent > 0)
                {
                    string conStr =  _configuration.GetConnectionString("CAMSConnection");

                    using (SqlConnection con = new SqlConnection(conStr))
                    {
                        SqlCommand cmd = new SqlCommand(@"
                            UPDATE User_LoginInfo_Trail
                            SET Status = 1
                            WHERE SrNo=@SrNo
                            AND Login_IP=@LoginIP", con);

                        cmd.Parameters.AddWithValue("@SrNo", code);
                        cmd.Parameters.AddWithValue("@LoginIP", ipAddress);

                        con.Open();

                        cmd.ExecuteNonQuery();
                    }

                    message = "Command Sent Successfully";
                }
                else
                {
                    message = "Command Send Failed";
                }

                socket.Disconnect(true);
                socket.Close();

                return Ok(new
                {
                    success = true,
                    message = message
                });
            }
            catch (SocketException ex)
            {
                return Ok(new
                {
                    success = false,
                    message = "Socket Error : " + ex.Message
                });
            }
            catch (Exception ex)
            {
                return Ok(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            finally
            {
                socket?.Dispose();
            }
        }

    }
}