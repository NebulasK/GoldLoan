using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Text;

namespace ICMS.Controllers
{
    public class PanelTestingController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public PanelTestingController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        public IActionResult PanelTesting()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/QC/PanelTesting.cshtml");
        }

        [HttpGet]
        public JsonResult GetSiteInfo(int PDDSRNO)
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("Data_PanelDashboard", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@PDDSRNO", PDDSRNO);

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
                            PANELMACID = rdr["PanelMacId"].ToString(),
                            PANELMODEL = rdr["Panel Model"].ToString(),
                            PANELTYPE = rdr["Panel Type"].ToString(),
                            PANELVERSION = rdr["PanelVersion"].ToString(),
                            PANELALTERNATEIP = rdr["Alternate_Panel_IP"].ToString(),
                            DVRIP = rdr["DVRIP"].ToString(),
                            DVRPORT = rdr["DVRPORT"].ToString(),
                            DVRMODEL = rdr["DVRMODEL"].ToString(),
                            DVRUSER = rdr["UserName"].ToString(),
                            PASSWORD = rdr["Password"].ToString(),
                            DVRSTATUS = rdr["DVRStatus"].ToString(),
                            STORAGEDATA = rdr["StorageData"].ToString(),
                            PANELSTATUS = rdr["Panel_Status"].ToString()
                        });
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public JsonResult LoadBranchComboAsClientQcPanelDash(string Client_site)
        {
            var data = new List<object>();

            string query = @"select SrNo, SiteName,DVR_IP,Panel_ID,Panel_IP,Branch_Code,NoofCamera,ActiveCameras  from Panels where Upper(UnderMaintainance) = 'QC' and (Branch_Code != null or Branch_Code !='' ) and CLIENT_SITE = @Client_site  order by SiteName";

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

        [HttpGet]
        public JsonResult GetSensorAlarmStatus(string PanelType, string PanelId, string DVRIP, string DVRPort, string ClientSite)
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("LoadSensorData", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.CommandTimeout = 300;
                    cmd.Parameters.AddWithValue("@PanelType", PanelType);
                    cmd.Parameters.AddWithValue("@PanelId", PanelId);
                    cmd.Parameters.AddWithValue("@DVRIP", DVRIP);
                    cmd.Parameters.AddWithValue("@DVRPort", DVRPort);
                    cmd.Parameters.AddWithValue("@Client_Site", ClientSite);

                    con.Open();

                    SqlDataReader rdr = cmd.ExecuteReader();

                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            SRNO = rdr["SrNo"].ToString(),
                            ALERTTYPE = rdr["ALERT_TYPE"].ToString(),
                            REMOTEVIEWIP = rdr["REMOTE_VIEW_IP"].ToString()
                        });
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public JsonResult GetRecordingDays(string DVRIP, string DVRPort, string ClientSite)
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("HealthConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("Get_CameraInfo_ForPanelDashboard", con))
                {

                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.CommandTimeout = 300;
                    cmd.Parameters.AddWithValue("@DVRIP", DVRIP);
                    cmd.Parameters.AddWithValue("@Client_Site", ClientSite);
                    cmd.Parameters.AddWithValue("@DVRPort", DVRPort);

                    con.Open();

                    SqlDataReader rdr = cmd.ExecuteReader();

                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            CHANNELNO = rdr["ChannelNo"].ToString(),
                            OLDRECDATE = rdr["Oldest_Recording_Date"].ToString(),
                            LASTRECDATE = rdr["Last_Recording_Date"].ToString(),
                            DAYSREC = rdr["days_rec"].ToString()
                        });
                    }
                }
            }

            return Json(data);
        }

        [HttpPost]
        public JsonResult PingSite(string ip)
        {
            try
            {
                Ping ping = new Ping();

                PingReply reply = ping.Send(ip, 3000);

                if (reply.Status == IPStatus.Success)
                {
                    return Json(new
                    {
                        success = true,
                        message = "PING SUCCESS - " + ip +
                                  " (" + reply.RoundtripTime + " ms)"
                    });
                }
                else
                {
                    return Json(new
                    {
                        success = false,
                        message = "PING FAILED - " + ip
                    });
                }
            }
            catch (Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = "ERROR : " + ex.Message
                });
            }
        }

        [HttpPost]
        public JsonResult SiteSensorOprations(string PanelIP, int PanelPort, string SensorCommand, string PanelID, string PanelMacId, string PanelVersion, string PanelModel)
        {
            // SEC-GX1616 Panel Operations

            if (PanelModel == "SEC-GX1616")
            {
                try
                {
                    PanelIP = PanelIP.Trim();
                    IPAddress IP = IPAddress.Parse(PanelIP);

                    Socket s = new Socket(AddressFamily.InterNetwork, SocketType.Stream, ProtocolType.Tcp);
                    s.Connect(IP, PanelPort);

                    if (!s.Connected)
                    {
                        return Json(new
                        {
                            success = false,
                            message = "Connection Failed."
                        });
                    }

                    if (SensorCommand == "ARM" || SensorCommand == "DISARM")
                    {
                        s.Send(Encoding.ASCII.GetBytes("SSTARTACC" + PanelID + "MAC" + PanelMacId + "RAFLENDD"));

                        Thread.Sleep(1000);

                        byte[] data = new byte[1024];
                        int receivedDataLength = s.Receive(data);

                        string stringData = Encoding.ASCII.GetString(data, 0, receivedDataLength);

                        int strMacPOS = stringData.IndexOf("&");

                        string panelStatus = stringData.Substring(strMacPOS + 1, 1) == "1" ? "ARM" : "DISARM";

                        if (panelStatus == SensorCommand)
                        {
                            return Json(new
                            {
                                success = false,
                                message = "Panel is already " + SensorCommand + "."
                            });
                        }

                        strMacPOS = stringData.IndexOf("#");

                        string strSetting = stringData.Substring(strMacPOS);

                        string command = "SSTARTACC" + PanelID + "MAC" + PanelMacId + (SensorCommand == "ARM" ? "WAFL&1" : "WAFL&0") + strSetting + "D";

                        s.Send(Encoding.ASCII.GetBytes(command));

                        Thread.Sleep(1000);

                        data = new byte[1024];
                        receivedDataLength = s.Receive(data);

                        stringData = Encoding.ASCII.GetString(data, 0, receivedDataLength);

                        s.Disconnect(false);

                        if (stringData.Contains("WADHT OK"))
                        {
                            return Json(new
                            {
                                success = true,
                                message = "Panel " + SensorCommand + " Success."
                            });
                        }

                        return Json(new
                        {
                            success = false,
                            message = "Panel " + SensorCommand + " Failed."
                        });
                    }

                    if (SensorCommand == "ARMDISARMSTATUS")
                    {
                        s.Send(Encoding.ASCII.GetBytes("SSTARTACC" + PanelID + "MAC" + PanelMacId + "RAFLENDD"));

                        Thread.Sleep(1000);

                        byte[] data = new byte[1024];
                        int receivedDataLength = s.Receive(data);

                        string stringData = Encoding.ASCII.GetString(data, 0, receivedDataLength);

                        int strMacPOS = stringData.IndexOf("&");

                        string status = stringData.Substring(strMacPOS + 1, 1) == "1" ? "ARM" : "DISARM";

                        s.Disconnect(false);

                        return Json(new
                        {
                            success = true,
                            message = status
                        });
                    }

                    s.Disconnect(false);

                    return Json(new
                    {
                        success = false,
                        message = "Invalid Command."
                    });
                }
                catch (Exception ex)
                {
                    return Json(new
                    {
                        success = false,
                        message = "ERROR : " + ex.Message
                    });
                }
            }

            // SEC-GX4816 Panel Operations

            else if (PanelModel == "SEC-GX4816")
            {
                try
                {
                    PanelIP = PanelIP.Trim();
                    IPAddress IP = IPAddress.Parse(PanelIP);

                    Socket s = new Socket(AddressFamily.InterNetwork, SocketType.Stream, ProtocolType.Tcp);
                    s.Connect(IP, PanelPort);

                    if (!s.Connected)
                    {
                        return Json(new
                        {
                            success = false,
                            message = "Connection Failed."
                        });
                    }

                    char lineFeed = Convert.ToChar(10);
                    char carriageReturn = Convert.ToChar(13);

                    string command = "";

                    if (SensorCommand == "ARM")
                    {
                        command = "5795004C\"SIA-DCS\"0001R000001L000000#<PANELID>[#<PANELID>|DCS016|W|000|4]_15:20:48,07-23-2019";
                    }
                    else if (SensorCommand == "DISARM")
                    {
                        command = "5795004C\"SIA-DCS\"0001R000001L000000#<PANELID>[#<PANELID>|DCS016|W|000|5]_15:20:48,07-23-2019";
                    }
                    else if (SensorCommand == "SOUNDERON")
                    {
                        command = "5795004C\"SIA-DCS\"0001R000001L000000#<PANELID>[#<PANELID>|DCS007|W|001|3]_15:20:48,07-23-2019";
                    }
                    else if (SensorCommand == "SOUNDEROFF")
                    {
                        command = "5795004C\"SIA-DCS\"0001R000001L000000#<PANELID>[#<PANELID>|DCS007|W|001|2]_17:58:56,07-22-2019";
                    }
                    else if (SensorCommand == "ARMDISARMSTATUS")
                    {
                        command = "B783004C\"SIA-DCS\"0001R000001L000000#<PANELID>[#<PANELID>|DCS010|R|000]_12:29:02,05-05-2020 ";
                    }
                    else
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = false,
                            message = "Invalid Command."
                        });
                    }

                    command = command.Replace("<PANELID>", PanelID);

                    s.Send(Encoding.ASCII.GetBytes(lineFeed + command + carriageReturn));

                    Thread.Sleep(1000);

                    byte[] data = new byte[1024];
                    int receivedDataLength = s.Receive(data);

                    string stringData = Encoding.ASCII.GetString(data, 0, receivedDataLength);

                    if (SensorCommand == "ARMDISARMSTATUS")
                    {
                        if (stringData.Trim().Contains("24"))
                        {
                            return Json(new
                            {
                                success = true,
                                message = "ARM"
                            });
                        }
                        else if (stringData.Trim().Contains("25"))
                        {
                            return Json(new
                            {
                                success = true,
                                message = "DISARM"
                            });
                        }
                        else
                        {
                            return Json(new
                            {
                                success = false,
                                message = "No Reply"
                            });
                        }
                    }

                    bool status = stringData.Trim().Contains("ACK");

                    if (SensorCommand == "ARM")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status ? "Panel ARM Success." : "Panel ARM Failed."
                        });
                    }

                    if (SensorCommand == "DISARM")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status ? "Panel DISARM Success." : "Panel DISARM Failed."
                        });
                    }

                    if (SensorCommand == "SOUNDERON")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status ? "Sounder ON Success." : "Sounder ON Failed."
                        });
                    }

                    if (SensorCommand == "SOUNDEROFF")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status ? "Sounder OFF Success." : "Sounder OFF Failed."
                        });
                    }

                    s.Disconnect(false);

                    return Json(new
                    {
                        success = false,
                        message = "Unknown Response."
                    });
                }
                catch (Exception ex)
                {
                    return Json(new
                    {
                        success = false,
                        message = "ERROR : " + ex.Message
                    });
                }
            }

            // SMARTI Panel Operations

            else if (PanelModel == "SMART-I(32)" || PanelModel == "SMART-I(04)" || PanelModel == "SMART-I(16)" || PanelModel == "SMART-I(64)" || PanelModel == "Jupiter")
            {
                try
                {
                    PanelIP = PanelIP.Trim();
                    IPAddress IP = IPAddress.Parse(PanelIP);

                    Socket s = new Socket(AddressFamily.InterNetwork, SocketType.Stream, ProtocolType.Tcp);

                    s.Connect(IP, PanelPort);

                    if (!s.Connected)
                    {
                        return Json(new
                        {
                            success = false,
                            message = "Connection Failed."
                        });
                    }

                    char carriageReturn = Convert.ToChar(13);

                    string command = "";

                    if (SensorCommand == "ARM")
                    {
                        command = "$1lp,65,0,";
                    }
                    else if (SensorCommand == "DISARM")
                    {
                        command = "$1lp,65,1,";
                    }
                    else if (SensorCommand == "SOUNDERON")
                    {
                        command = "$1lO,61,0,1,1,";
                    }
                    else if (SensorCommand == "SOUNDEROFF")
                    {
                        command = "$1lO,61,0,1,0,";
                    }
                    else if (SensorCommand == "SHUTTEROPEN")
                    {
                        command = "$1lO,62,0,11,20,";
                    }
                    else if (SensorCommand == "SHUTTERCLOSE")
                    {
                        command = "$1lO,62,0,12,20,";
                    }
                    else if (SensorCommand == "UPSMAINSON")
                    {
                        command = "$1lO,61,0,8,0,";
                    }
                    else if (SensorCommand == "UPSMAINSOFF")
                    {
                        command = "$1lO,61,0,8,1,";
                    }
                    else if (SensorCommand == "ARMDISARMSTATUS")
                    {
                        command = "$1lv,4,";
                    }
                    else
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = false,
                            message = "Invalid Command."
                        });
                    }

                    s.Send(Encoding.ASCII.GetBytes(command + carriageReturn));

                    Thread.Sleep(1000);

                    byte[] data = new byte[1024];
                    int receivedDataLength = s.Receive(data);

                    string stringData = Encoding.ASCII.GetString(data, 0, receivedDataLength);

                    if (SensorCommand == "ARMDISARMSTATUS")
                    {
                        if (stringData.Trim().Contains(","))
                        {
                            string[] strDataReply = stringData.Split(',');

                            if (strDataReply.Length > 12)
                            {
                                string panelStatus = strDataReply[12];

                                s.Disconnect(false);

                                if (panelStatus.Contains("A"))
                                {
                                    return Json(new
                                    {
                                        success = true,
                                        message = "ARM"
                                    });
                                }

                                if (panelStatus.Contains("D"))
                                {
                                    return Json(new
                                    {
                                        success = true,
                                        message = "DISARM"
                                    });
                                }

                                if (panelStatus.Contains("P"))
                                {
                                    return Json(new
                                    {
                                        success = true,
                                        message = "PARTIAL ARM"
                                    });
                                }

                                if (panelStatus.Contains("T"))
                                {
                                    return Json(new
                                    {
                                        success = true,
                                        message = "TEST MODE"
                                    });
                                }
                            }
                        }

                        s.Disconnect(false);

                        return Json(new
                        {
                            success = false,
                            message = "No Reply"
                        });
                    }

                    bool status = false;

                    if (SensorCommand == "ARM" || SensorCommand == "DISARM")
                    {
                        status = stringData.Trim().Contains("#1p,4E,");

                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Panel " + SensorCommand + " Success."
                                : "Panel " + SensorCommand + " Failed."
                        });
                    }

                    if (SensorCommand == "SOUNDERON")
                    {
                        status = stringData.Trim().Contains("#1O,061,6A,");

                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Sounder ON Success."
                                : "Sounder ON Failed."
                        });
                    }

                    if (SensorCommand == "SOUNDEROFF")
                    {
                        status = stringData.Trim().Contains("#1O,061,6A,");

                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Sounder OFF Success."
                                : "Sounder OFF Failed."
                        });
                    }

                    if (SensorCommand == "SHUTTEROPEN")
                    {
                        status = stringData.Trim().Contains("#1O,062,69,");

                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Shutter OPEN Success."
                                : "Shutter OPEN Failed."
                        });
                    }

                    if (SensorCommand == "SHUTTERCLOSE")
                    {
                        status = stringData.Trim().Contains("#1O,062,69,");

                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Shutter CLOSE Success."
                                : "Shutter CLOSE Failed."
                        });
                    }

                    if (SensorCommand == "UPSMAINSON")
                    {
                        status = stringData.Trim().Contains("#1O,061,6A,");

                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "UPS MAINS ON Success."
                                : "UPS MAINS ON Failed."
                        });
                    }

                    if (SensorCommand == "UPSMAINSOFF")
                    {
                        status = stringData.Trim().Contains("#1O,061,6A,");

                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "UPS MAINS OFF Success."
                                : "UPS MAINS OFF Failed."
                        });
                    }

                    s.Disconnect(false);

                    return Json(new
                    {
                        success = false,
                        message = "Unknown Response."
                    });
                }
                catch (Exception ex)
                {
                    return Json(new
                    {
                        success = false,
                        message = "ERROR : " + ex.Message
                    });
                }
            }

            // RASS Panel Operations

            else if (PanelModel == "RASS_SAP_500" || PanelModel == "RASS_SAP_300")
            {
                try
                {
                    PanelIP = PanelIP.Trim();
                    IPAddress IP = IPAddress.Parse(PanelIP);

                    Socket s = new Socket(AddressFamily.InterNetwork, SocketType.Stream, ProtocolType.Tcp);

                    s.Connect(IP, PanelPort);

                    if (!s.Connected)
                    {
                        return Json(new
                        {
                            success = false,
                            message = "Connection Failed."
                        });
                    }

                    char lineFeed = Convert.ToChar(10);
                    char carriageReturn = Convert.ToChar(13);

                    string command = "";

                    if (SensorCommand == "ARM")
                    {
                        command = "DADC004F\"SIA-DCS\"0002R123456L654321#<PANELID>[#<PANELID>|NYY005][N|004|A]_12:50:34,02-17-2020";
                    }
                    else if (SensorCommand == "DISARM")
                    {
                        command = "5D0E004F\"SIA-DCS\"0002R123456L654321#<PANELID>[#<PANELID>|NYY005][N|004|D]_12:53:26,02-17-2020";
                    }
                    else if (SensorCommand == "SOUNDERON")
                    {
                        command = "F6A7004F\"SIA-DCS\"0001R123456L654321#<PANELID>[#<PANELID>|NYY005][N|002|1]_12:48:43,02-17-2020";
                    }
                    else if (SensorCommand == "SOUNDEROFF")
                    {
                        command = "F6A7004F\"SIA-DCS\"0001R123456L654321#<PANELID>[#<PANELID>|NYY005][N|002|0]_12:48:43,02-17-2020";
                    }
                    else if (SensorCommand == "FIRERESET")
                    {
                        command = "F6A7004F\"SIA-DCS\"0001R123456L654321#<PANELID>[#<PANELID>|NYY005][N|002|0]_12:48:43,02-17-2020";
                    }
                    else if (SensorCommand == "SHUTTEROPEN")
                    {
                        command = "27630053\"SIA-DCS\"0001R123456L654321#<PANELID>[#<PANELID>|NYY005][N|015|001|1]_12:48:43,02-17-2020";
                    }
                    else if (SensorCommand == "SHUTTERCLOSE")
                    {
                        command = "27630053\"SIA-DCS\"0001R123456L654321#<PANELID>[#<PANELID>|NYY005][N|015|001|0]_12:48:43,02-17-2020";
                    }
                    else if (SensorCommand == "ARMDISARMSTATUS")
                    {
                        command = "2BC5004F\"SIA-DCS\"0002R123456L654321#<PANELID>[#<PANELID>|NYY004][N|004|R]_16:57:06,05-06-2020";
                    }
                    else
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = false,
                            message = "Invalid Command."
                        });
                    }

                    command = command.Replace("<PANELID>", PanelID);

                    s.Send(Encoding.ASCII.GetBytes(lineFeed + command + carriageReturn));

                    if (SensorCommand == "DISARM" || SensorCommand == "ARMDISARMSTATUS")
                        Thread.Sleep(5000);
                    else if (SensorCommand == "SHUTTEROPEN" || SensorCommand == "SHUTTERCLOSE")
                        Thread.Sleep(2000);
                    else
                        Thread.Sleep(1000);

                    byte[] data = new byte[1024];
                    int receivedDataLength = s.Receive(data);

                    string stringData = Encoding.ASCII.GetString(data, 0, receivedDataLength);

                    if (SensorCommand == "ARMDISARMSTATUS")
                    {
                        int index1 = stringData.LastIndexOf('[');

                        if (index1 > 0)
                        {
                            int index2 = stringData.LastIndexOf(']');

                            if (index2 > index1)
                            {
                                string strReply = stringData.Substring(index1, index2 - index1);

                                string[] result = strReply.Split('|');

                                if (result.Length > 3)
                                {
                                    if (result[2] == "1")
                                    {
                                        if (result[3] == "1")
                                        {
                                            return Json(new
                                            {
                                                success = true,
                                                message = "ARM"
                                            });
                                        }

                                        if (result[3] == "2")
                                        {
                                            return Json(new
                                            {
                                                success = true,
                                                message = "PARTIAL DISARM"
                                            });
                                        }
                                    }

                                    if (result[2] == "0")
                                    {
                                        if (result[3] == "0")
                                        {
                                            return Json(new
                                            {
                                                success = true,
                                                message = "DISARM"
                                            });
                                        }
                                    }
                                }
                            }
                        }

                        s.Disconnect(false);

                        return Json(new
                        {
                            success = false,
                            message = "Unable to Get Panel Status."
                        });
                    }

                    bool status = stringData.Trim().Contains("ACK");



                    if (SensorCommand == "ARM")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Panel ARM Success."
                                : "Panel ARM Failed."
                        });
                    }

                    if (SensorCommand == "DISARM")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Panel DISARM Success."
                                : "Panel DISARM Failed."
                        });
                    }

                    if (SensorCommand == "SOUNDERON")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Sounder ON Success."
                                : "Sounder ON Failed."
                        });
                    }

                    if (SensorCommand == "SOUNDEROFF")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Sounder OFF Success."
                                : "Sounder OFF Failed."
                        });
                    }

                    if (SensorCommand == "FIRERESET")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Fire Reset Success."
                                : "Fire Reset Failed."
                        });
                    }

                    if (SensorCommand == "SHUTTEROPEN")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Shutter OPEN Success."
                                : "Shutter OPEN Failed."
                        });
                    }

                    if (SensorCommand == "SHUTTERCLOSE")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Shutter CLOSE Success."
                                : "Shutter CLOSE Failed."
                        });
                    }

                    s.Disconnect(false);

                    return Json(new
                    {
                        success = false,
                        message = "Unknown Response."
                    });
                }
                catch (Exception ex)
                {
                    return Json(new
                    {
                        success = false,
                        message = "ERROR : " + ex.Message
                    });
                }
            }

            // UTOPIATECH Panel Operations

            else if (PanelModel == "UTOPIATECH")
            {
                try
                {
                    PanelIP = PanelIP.Trim();
                    IPAddress IP = IPAddress.Parse(PanelIP);

                    Socket s = new Socket(AddressFamily.InterNetwork,
                                          SocketType.Stream,
                                          ProtocolType.Tcp);

                    s.Connect(IP, PanelPort);

                    if (!s.Connected)
                    {
                        return Json(new
                        {
                            success = false,
                            message = "Connection Failed."
                        });
                    }

                    char lineFeed = Convert.ToChar(10);
                    char carriageReturn = Convert.ToChar(13);

                    string command = "";

                    if (SensorCommand == "ARM")
                    {
                        command = "19CC0048\"SIA-DCS\"0001R000001L000000#<PANELID>[#<PANELID>|NUT001|1]_16:37:32,05-16-2023";
                    }
                    else if (SensorCommand == "DISARM")
                    {
                        command = "F9EB0046\"SIA-DCS\"0001R000001L000000#<PANELID>[#<PANELID>|NUT014|0|002]_17:53:41,12-13-2024";
                    }
                    else if (SensorCommand == "SOUNDERON")
                    {
                        command = "4FA10048\"SIA-DCS\"0001R000001L000000#<PANELID>[#<PANELID>|NUT003|1]_16:48:52,05-16-2023";
                    }
                    else if (SensorCommand == "SOUNDEROFF")
                    {
                        command = "86BC0048\"SIA-DCS\"0001R000001L000000#<PANELID>[#<PANELID>|NUT003|0]_16:49:02,05-16-2023";
                    }
                    else if (SensorCommand == "DVR_RST")
                    {
                        command = "12E70046\"SIA-DCS\"0001R000001L000000#<PANELID>[#<PANELID>|NUT007]_16:51:52,05-16-2023";
                    }
                    else if (SensorCommand == "PANEL_RESTART")
                    {
                        command = "89380046\"SIA-DCS\"0001R000001L000000#<PANELID>[#<PANELID>|NUT002]_16:38:52,05-16-2023";
                    }
                    else if (SensorCommand == "TWOWAY_RESTART")
                    {
                        command = "4F4A0046\"SIA-DCS\"0001R000001L000000#<PANELID>[#<PANELID>|NUT005]_16:51:52,05-16-2023";
                    }
                    else if (SensorCommand == "ARMDISARMSTATUS")
                    {
                        command = "59FB0046\"SIA-DCS\"0001R000001L000000#<PANELID>[#<PANELID>|NUT011]_16:53:03,05-16-2023";
                    }
                    else if (SensorCommand == "PARTIALDISARM")
                    {
                        command = "F9EB0046\"SIA-DCS\"0001R000001L000000#<PANELID>[#<PANELID>|NUT014|0|001]_17:53:41,12-13-2024";
                    }
                    else
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = false,
                            message = "Invalid Command."
                        });
                    }

                    command = command.Replace("<PANELID>", PanelID);

                    s.Send(Encoding.ASCII.GetBytes(lineFeed + command + carriageReturn));

                    Thread.Sleep(1000);

                    byte[] data = new byte[1024];
                    int receivedDataLength = s.Receive(data);

                    string stringData = Encoding.ASCII.GetString(data, 0, receivedDataLength);


                    if (SensorCommand == "ARMDISARMSTATUS")
                    {
                        s.Disconnect(false);

                        if (stringData.Trim().Contains("|1"))
                        {
                            return Json(new
                            {
                                success = true,
                                message = "ARM"
                            });
                        }
                        else if (stringData.Trim().Contains("|0"))
                        {
                            return Json(new
                            {
                                success = true,
                                message = "DISARM"
                            });
                        }
                        else
                        {
                            return Json(new
                            {
                                success = false,
                                message = "No Reply"
                            });
                        }
                    }

                    bool status = stringData.Trim().Contains("ACK");


                    if (SensorCommand == "ARM")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Panel ARM Success."
                                : "Panel ARM Failed."
                        });
                    }

                    if (SensorCommand == "DISARM")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Panel DISARM Success."
                                : "Panel DISARM Failed."
                        });
                    }

                    if (SensorCommand == "PARTIALDISARM")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Panel PARTIAL DISARM Success."
                                : "Panel PARTIAL DISARM Failed."
                        });
                    }

                    if (SensorCommand == "SOUNDERON")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Sounder ON Success."
                                : "Sounder ON Failed."
                        });
                    }

                    if (SensorCommand == "SOUNDEROFF")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Sounder OFF Success."
                                : "Sounder OFF Failed."
                        });
                    }

                    if (SensorCommand == "DVR_RST")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "DVR Reset Success."
                                : "DVR Reset Failed."
                        });
                    }

                    if (SensorCommand == "PANEL_RESTART")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Panel Restart Success."
                                : "Panel Restart Failed."
                        });
                    }

                    if (SensorCommand == "TWOWAY_RESTART")
                    {
                        s.Disconnect(false);

                        return Json(new
                        {
                            success = status,
                            message = status
                                ? "Two Way Restart Success."
                                : "Two Way Restart Failed."
                        });
                    }

                    s.Disconnect(false);

                    return Json(new
                    {
                        success = false,
                        message = "Unknown Response."
                    });
                }
                catch (Exception ex)
                {
                    return Json(new
                    {
                        success = false,
                        message = "ERROR : " + ex.Message
                    });
                }
            }


            return Json(new
            {
                success = false,
                message = "Unsupported Panel Model."
            });

        }

        [HttpGet]
        public JsonResult PanelZoneStatus(string PanelIP, int PanelPort, string SensorCommand, string PanelID, string PanelModel)
        {
            if (PanelModel == "RASS_SAP_500" || PanelModel == "RASS_SAP_300")
            {
                try
                {
                    PanelIP = PanelIP.Trim();
                    IPAddress IP = IPAddress.Parse(PanelIP);

                    Socket s = new Socket(AddressFamily.InterNetwork,
                                          SocketType.Stream,
                                          ProtocolType.Tcp);

                    s.Connect(IP, PanelPort);

                    if (!s.Connected)
                    {
                        return Json(new
                        {
                            success = false,
                            message = "Connection Failed."
                        });
                    }

                    char lineFeed = Convert.ToChar(10);
                    char carriageReturn = Convert.ToChar(13);

                    if (SensorCommand == "STATUS")
                    {
                        string stringDataAll = "";
                        string stringDataAll2 = "";

                        // Zone 1
                        string command = @"CCCC004F""SIA-DCS""0001R000001L000000#<PANELID>[#<PANELID>|NYY040]_18:40:59,05-07-2020";
                        command = command.Replace("<PANELID>", PanelID);

                        s.Send(Encoding.ASCII.GetBytes(lineFeed + command + carriageReturn));

                        Thread.Sleep(5000);

                        byte[] data = new byte[1024];
                        int receivedDataLength = s.Receive(data);

                        string stringData = Encoding.ASCII.GetString(data, 0, receivedDataLength);

                        if (stringData.Contains("NYY040"))
                        {
                            int index1 = stringData.LastIndexOf('[') + 3;
                            int index2 = stringData.LastIndexOf(']');

                            stringDataAll = stringData.Substring(index1, index2 - index1) + "|";
                        }

                        // Zone 2
                        command = @"CCCC004F""SIA-DCS""0001R000001L000000#<PANELID>[#<PANELID>|NYY041]_15:16:28,02-25-2020";
                        command = command.Replace("<PANELID>", PanelID);

                        s.Send(Encoding.ASCII.GetBytes(lineFeed + command + carriageReturn));

                        Thread.Sleep(5000);

                        data = new byte[1024];
                        receivedDataLength = s.Receive(data);

                        stringData = Encoding.ASCII.GetString(data, 0, receivedDataLength);

                        if (stringData.Contains("NYY041"))
                        {
                            int index1 = stringData.LastIndexOf('[') + 3;
                            int index2 = stringData.LastIndexOf(']');

                            stringDataAll2 = stringData.Substring(index1, index2 - index1) + "|";
                        }

                        s.Disconnect(false);

                        return Json(new
                        {
                            success = true,
                            message = stringDataAll + stringDataAll2
                        });
                    }

                    s.Disconnect(false);

                    return Json(new
                    {
                        success = false,
                        message = "Invalid Command."
                    });

                }
                catch (Exception ex)
                {
                    return Json(new
                    {
                        success = false,
                        message = "ERROR : " + ex.Message
                    });
                }
            }

            else if (PanelModel == "SMART-I(32)" || PanelModel == "SMART-I(04)" || PanelModel == "SMART-I(16)" || PanelModel == "SMART-I(64)" || PanelModel == "Jupiter")
            {
                try
                {
                    PanelIP = PanelIP.Trim();
                    IPAddress IP = IPAddress.Parse(PanelIP);

                    Socket s = new Socket(AddressFamily.InterNetwork,
                                          SocketType.Stream,
                                          ProtocolType.Tcp);

                    s.Connect(IP, PanelPort);

                    if (!s.Connected)
                    {
                        return Json(new
                        {
                            success = false,
                            message = "Connection Failed."
                        });
                    }

                    char carriageReturn = Convert.ToChar(13);

                    if (SensorCommand == "STATUS")
                    {
                        string command = "$1lv,4,";

                        s.Send(Encoding.ASCII.GetBytes(command + carriageReturn));

                        Thread.Sleep(1000);

                        byte[] data = new byte[1024];
                        int receivedDataLength = s.Receive(data);

                        string stringData = Encoding.ASCII.GetString(data, 0, receivedDataLength);

                        if (stringData.Trim().Contains(","))
                        {
                            string[] strDataReply = stringData.Split(',');

                            if (strDataReply.Length > 10)
                            {
                                s.Disconnect(false);

                                return Json(new
                                {
                                    success = true,
                                    message = strDataReply[10] + "|"
                                });
                            }

                            s.Disconnect(false);

                            return Json(new
                            {
                                success = false,
                                message = "Invalid panel response."
                            });
                        }

                        s.Disconnect(false);

                        return Json(new
                        {
                            success = false,
                            message = "No Status Received."
                        });
                    }

                    s.Disconnect(false);

                    return Json(new
                    {
                        success = false,
                        message = "Invalid Command."
                    });
                }
                catch (Exception ex)
                {
                    return Json(new
                    {
                        success = false,
                        message = "ERROR : " + ex.Message
                    });
                }
            }

            else if (PanelModel == "SEC-GX1616")
            {
                try
                {
                    PanelIP = PanelIP.Trim();
                    IPAddress IP = IPAddress.Parse(PanelIP);

                    Socket s = new Socket(AddressFamily.InterNetwork,
                                          SocketType.Stream,
                                          ProtocolType.Tcp);

                    s.Connect(IP, PanelPort);

                    if (!s.Connected)
                    {
                        return Json(new
                        {
                            success = false,
                            message = "Connection Failed."
                        });
                    }

                    if (SensorCommand == "STATUS")
                    {
                        string command = "LF>092A0046" + Convert.ToChar(34) +
                                         "SIA-DCS" +
                                         "0001R000001L000000#<PANELID>[#<PANELID>|INS]_10:59:10,10-02-2013<CR>";

                        command = command.Replace("<PANELID>", PanelID);

                        s.Send(Encoding.ASCII.GetBytes(command));

                        Thread.Sleep(1000);

                        byte[] data = new byte[1024];
                        int receivedDataLength = s.Receive(data);

                        string stringData = Encoding.ASCII.GetString(data, 0, receivedDataLength);

                        if (stringData.Trim().Contains("IS"))
                        {
                            int index1 = stringData.IndexOf('|') + 1;
                            int index2 = stringData.IndexOf(']');

                            string panelStatus = stringData.Substring(index1, index2 - index1);

                            s.Disconnect(false);

                            return Json(new
                            {
                                success = true,
                                message = panelStatus
                            });
                        }

                        s.Disconnect(false);

                        return Json(new
                        {
                            success = false,
                            message = "Panel Status Failed."
                        });
                    }

                    s.Disconnect(false);

                    return Json(new
                    {
                        success = false,
                        message = "Invalid Command."
                    });
                }
                catch (Exception ex)
                {
                    return Json(new
                    {
                        success = false,
                        message = "ERROR : " + ex.Message
                    });
                }
            }

            else if (PanelModel == "SEC-GX4816")
            {
                try
                {
                    PanelIP = PanelIP.Trim();
                    IPAddress IP = IPAddress.Parse(PanelIP);

                    char lineFeed = Convert.ToChar(10);
                    char carriageReturn = Convert.ToChar(13);

                    if (SensorCommand == "STATUS")
                    {
                        string stringDataAll = "";
                        string command = "";

                        // ---------------- Zone 1 ----------------

                        Socket s = new Socket(AddressFamily.InterNetwork,
                                              SocketType.Stream,
                                              ProtocolType.Tcp);

                        s.Connect(IP, PanelPort);

                        if (!s.Connected)
                        {
                            return Json(new
                            {
                                success = false,
                                message = "Connection Failed."
                            });
                        }

                        command = @"A0F2004A""SIA-DCS""0001R000001L000000#<PANELID>[#<PANELID>|DCS008|R|000]_15:12:43,01-23-2020";
                        command = command.Replace("<PANELID>", PanelID);

                        s.Send(Encoding.ASCII.GetBytes(lineFeed + command + carriageReturn));

                        Thread.Sleep(1000);

                        byte[] data = new byte[1024];
                        int receivedDataLength = s.Receive(data);

                        string stringData = Encoding.ASCII.GetString(data, 0, receivedDataLength);

                        if (stringData.Length > 0)
                        {
                            int index1 = stringData.LastIndexOf('|') + 1;
                            int index2 = stringData.IndexOf(']');

                            stringDataAll += stringData.Substring(index1, index2 - index1);
                        }

                        //s.Disconnect(true);
                        //s.Close();

                        // ---------------- Zone 2 ----------------

                        Socket s1 = new Socket(AddressFamily.InterNetwork,
                                               SocketType.Stream,
                                               ProtocolType.Tcp);

                        s1.Connect(IP, PanelPort);

                        if (s1.Connected)
                        {
                            command = @"6C22004A""SIA-DCS""0001R000001L000000#<PANELID>[#<PANELID>|DCS008|R|001]_15:12:43,01-23-2020";
                            command = command.Replace("<PANELID>", PanelID);

                            s1.Send(Encoding.ASCII.GetBytes(lineFeed + command + carriageReturn));

                            Thread.Sleep(1000);

                            byte[] data2 = new byte[1024];
                            int receivedDataLength2 = s1.Receive(data2);

                            string stringData2 = Encoding.ASCII.GetString(data2, 0, receivedDataLength2);

                            if (stringData2.Length > 0)
                            {
                                int index3 = stringData2.LastIndexOf('|') + 1;
                                int index4 = stringData2.IndexOf(']');

                                stringDataAll += stringData2.Substring(index3, index4 - index3);
                            }

                            //s1.Disconnect(true);
                            //s1.Close();
                        }

                        // ---------------- Zone 3 ----------------

                        Socket s2 = new Socket(AddressFamily.InterNetwork,
                                               SocketType.Stream,
                                               ProtocolType.Tcp);

                        s2.Connect(IP, PanelPort);

                        if (s2.Connected)
                        {
                            command = @"6C22004A""SIA-DCS""0001R000001L000000#<PANELID>[#<PANELID>|DCS008|R|002]_15:12:43,01-23-2020";
                            command = command.Replace("<PANELID>", PanelID);

                            s2.Send(Encoding.ASCII.GetBytes(lineFeed + command + carriageReturn));

                            Thread.Sleep(1000);

                            byte[] data3 = new byte[1024];
                            int receivedDataLength3 = s2.Receive(data3);

                            string stringData3 = Encoding.ASCII.GetString(data3, 0, receivedDataLength3);

                            if (stringData3.Length > 0)
                            {
                                int index5 = stringData3.LastIndexOf('|') + 1;
                                int index6 = stringData3.IndexOf(']');

                                stringDataAll += stringData3.Substring(index5, index6 - index5);
                            }

                            //s2.Disconnect(true);
                            //s2.Close();
                        }

                        return Json(new
                        {
                            success = true,
                            message = stringDataAll
                        });
                    }

                    return Json(new
                    {
                        success = false,
                        message = "Invalid Command."
                    });
                }
                catch (Exception ex)
                {
                    return Json(new
                    {
                        success = false,
                        message = "ERROR : " + ex.Message
                    });
                }
            }

            return Json(new
            {
                success = false,
                message = "Unsupported Panel Model."
            });

        }


    }
}