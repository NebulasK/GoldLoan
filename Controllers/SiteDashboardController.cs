using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class SiteDashboardController : Controller
    {
        private readonly IConfiguration _configuration;
        private readonly ClientService _clientService;

        public SiteDashboardController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }


        // =====================================================
        // PAGE
        // =====================================================

        [HttpGet]
        public IActionResult SiteDashboard()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Dashboard/SiteDashboard.cshtml");
        }


        // =====================================================
        // GET SITE DASHBOARD DATA
        // =====================================================

        [HttpGet]
        public JsonResult SP_GetSiteDashboard(string Client)
        {
            try
            {
                string conStr = _configuration.GetConnectionString("CAMSConnection");


                // -------------------------------------------------
                // CONNECTION STRING VALIDATION
                // -------------------------------------------------

                if (string.IsNullOrWhiteSpace(conStr))
                {
                    return Json(new
                    {
                        success = false,
                        message = "CAMSConnection connection string is not configured.",
                        summary = new
                        {
                            TotalSiteCount = 0,
                            PanelOnlineCount = 0,
                            PanelOfflineCount = 0,
                            TotalTodayAlertsCount = 0
                        },
                        sites = new List<object>(),
                        totalRecords = 0
                    });
                }


                // -------------------------------------------------
                // DEFAULT SUMMARY
                // -------------------------------------------------

                var summary = new
                {
                    TotalSiteCount = 0,
                    PanelOnlineCount = 0,
                    PanelOfflineCount = 0,
                    TotalTodayAlertsCount = 0
                };


                // -------------------------------------------------
                // SITE LIST
                // -------------------------------------------------

                var sites = new List<object>();


                // -------------------------------------------------
                // DATABASE CONNECTION
                // -------------------------------------------------

                using (SqlConnection con = new SqlConnection(conStr))
                {

                    using (SqlCommand cmd = new SqlCommand("SP_GetSiteDashboard", con))
                    {

                        cmd.CommandType = CommandType.StoredProcedure;
                        cmd.Parameters.AddWithValue("@Client", Client);

                        cmd.CommandTimeout = 120;


                        con.Open();


                        // -------------------------------------------------
                        // EXECUTE STORED PROCEDURE
                        // -------------------------------------------------

                        using (SqlDataReader reader =
                               cmd.ExecuteReader())
                        {

                            // =================================================
                            // RESULT SET 1 - SUMMARY
                            // =================================================

                            if (reader.Read())
                            {

                                int totalSiteCount = 0;

                                int panelOnlineCount = 0;

                                int panelOfflineCount = 0;

                                int totalTodayAlertsCount = 0;


                                if (reader["TotalSiteCount"] != DBNull.Value)
                                {
                                    totalSiteCount = Convert.ToInt32(reader["TotalSiteCount"]);
                                }


                                if (reader["PanelOnlineCount"] != DBNull.Value)
                                {
                                    panelOnlineCount = Convert.ToInt32(reader["PanelOnlineCount"]);
                                }


                                if (reader["PanelOfflineCount"] != DBNull.Value)
                                {
                                    panelOfflineCount = Convert.ToInt32(reader["PanelOfflineCount"]);
                                }


                                if (reader["TotalTodayAlertsCount"] != DBNull.Value)
                                {
                                    totalTodayAlertsCount = Convert.ToInt32(reader["TotalTodayAlertsCount"]);
                                }


                                summary = new
                                {
                                    TotalSiteCount = totalSiteCount,

                                    PanelOnlineCount = panelOnlineCount,

                                    PanelOfflineCount = panelOfflineCount,

                                    TotalTodayAlertsCount = totalTodayAlertsCount
                                };
                            }


                            // =================================================
                            // RESULT SET 2 - SITES
                            // =================================================

                            if (reader.NextResult())
                            {

                                while (reader.Read())
                                {

                                    string siteName = reader["SiteName"] != DBNull.Value ? Convert.ToString(reader["SiteName"]) : "";


                                    string panelID = reader["PanelID"] != DBNull.Value ? Convert.ToString(reader["PanelID"]) : "";


                                    string dvrIP = reader["DVRIP"] != DBNull.Value ? Convert.ToString(reader["DVRIP"]) : "";


                                    string dvrPort = reader["DVRPort"] != DBNull.Value ? Convert.ToString(reader["DVRPort"]) : "";


                                    string lastPanelUpdated = reader["LastPanelUpdated"] != DBNull.Value ? Convert.ToString(reader["LastPanelUpdated"]) : "";


                                    int todayAlertCount = 0;


                                    if (reader["TodayAlertCount"] != DBNull.Value)
                                    {
                                        todayAlertCount = Convert.ToInt32(reader["TodayAlertCount"]);
                                    }


                                    string panelStatus = reader["PanelStatus"] != DBNull.Value ? Convert.ToString(reader["PanelStatus"]) : "NOT REGISTERED";


                                    string alertType = reader["AlertType"] != DBNull.Value ? Convert.ToString(reader["AlertType"]) : "No Alert";


                                    string lastAlertDateTime = reader["LastAlertDateTime"] != DBNull.Value ? Convert.ToString(reader["LastAlertDateTime"]) : "";


                                    // -------------------------------------------------
                                    // ADD SITE
                                    // -------------------------------------------------

                                    sites.Add(new
                                    {
                                        SiteName = siteName,

                                        PanelID = panelID,

                                        DVRIP = dvrIP,

                                        DVRPort = dvrPort,

                                        LastPanelUpdated = lastPanelUpdated,

                                        TodayAlertCount = todayAlertCount,

                                        PanelStatus = panelStatus,

                                        AlertType = alertType,

                                        LastAlertDateTime = lastAlertDateTime
                                    });
                                }
                            }

                        }
                    }
                }


                // =====================================================
                // SUCCESS RESPONSE
                // =====================================================

                return Json(new
                {
                    success = true,

                    message = "Site dashboard loaded successfully.",

                    summary = summary,

                    sites = sites,

                    totalRecords = sites.Count
                });
            }
            catch (SqlException ex)
            {

                // -----------------------------------------------------
                // SQL ERROR
                // -----------------------------------------------------

                return Json(new
                {
                    success = false,

                    message = "Database error while loading site dashboard.",

                    error =
                        ex.Message,

                    summary = new
                    {
                        TotalSiteCount = 0,
                        PanelOnlineCount = 0,
                        PanelOfflineCount = 0,
                        TotalTodayAlertsCount = 0
                    },

                    sites = new List<object>(),

                    totalRecords = 0
                });
            }
            catch (Exception ex)
            {

                // -----------------------------------------------------
                // GENERAL ERROR
                // -----------------------------------------------------

                return Json(new
                {
                    success = false,

                    message = "Unexpected error while loading site dashboard.",

                    error = ex.Message,

                    summary = new
                    {
                        TotalSiteCount = 0,
                        PanelOnlineCount = 0,
                        PanelOfflineCount = 0,
                        TotalTodayAlertsCount = 0
                    },

                    sites = new List<object>(),

                    totalRecords = 0
                });
            }
        }
    }
}