let table;
let ClientName;

$(document).ready(function () {
    LoadSiteAsClientwise();
    UserCode = (sessionStorage.getItem("EditUserCode") == null ? 0 : sessionStorage.getItem("EditUserCode"));

    GetData(UserCode);

    GetTypeService();
    GetSiteType();

    GetIntrusionSystem();
    GetFireSystem();
    GetCCTVSystem();
    // alert(searchParams.get("id"));
    if (UserCode == null || UserCode == 0) {
        $('#clientDropdown').prop('disabled', false);
        $('#ddlSites').prop('disabled', false);

        $('#GenerateExcel').hide();
        $('#SaveBtnDiv').show();

    } else {
        $('#clientDropdown').prop('disabled', true);
        $('#ddlSites').prop('disabled', true);
        $('#cmbMainPanel').prop('disabled', true);
        $('#cmbDVR').prop('disabled', true);
        $('#cmbHDDAvailable').prop('disabled', true);
        $('#cmbFirePanel').prop('disabled', true);
        $('#cmbIntrusionPanel').prop('disabled', true);
        $('#cmbATMBranchLockerSmokeSensor').prop('disabled', true);
        $('#cmbATMBranchLockerPIRSensor').prop('disabled', true);
        $('#cmbATMBranchGlassBreakSensor').prop('disabled', true);
        $('#cmbATMMachineDoorVibrationThermalRemovalsensor').prop('disabled', true);
        $('#cmbBranchATM').prop('disabled', true);
        $('#cmbsounder').prop('disabled', true);
        $('#cmbmanual').prop('disabled', true);
        $('#cmbBranchPanic').prop('disabled', true);
        $('#cmbserverroom').prop('disabled', true);
        $('#cmbLockerdoor').prop('disabled', true);
        $('#cmbATMbranch').prop('disabled', true);
        $('#cmbsiteonline').prop('disabled', true);
        $('#cmbdeskserver').prop('disabled', true);
        $('#cmbBattery_Backup').prop('disabled', true);
        $('#ddlTypeService').prop('disabled', true);
        $('#cmbSitetype').prop('disabled', true);
        $('#cmbintrusionSystem').prop('disabled', true);
        $('#cmbFireSystem').prop('disabled', true);
        $('#cmbCCTVSytem').prop('disabled', true);
        $('#ddlZone').prop('disabled', true);
        $('#ddlZone_No').prop('disabled', true);
        $('#ddlCamera').prop('disabled', true);
        $('#FinalRemark').prop('disabled', true);
        $('#EngineerName').prop('disabled', true);
        $('#ContactNo').prop('disabled', true);
        $('#CustomerName').prop('disabled', true);
        $('#EmployeeCode').prop('disabled', true);
        $('#EmployeeContactNo').prop('disabled', true);

        $('#SaveBtnDiv').hide();
        $('#GenerateExcel').show();
    }
});

// Cancel button click
$("#cancelBtn").click(function () {
    window.location.href = "/PMC/PMC?t=" + new Date().getTime();
});

function GetData(UserID) {

    if (UserCode != "") {

        $.ajax({
            url: "/PMC/GetPMCData",
            type: "GET",
            data: {
                id: UserID
            },
            success: function (res) {
                $("#lblBranch").val(res[0].branchcode);
                $("#lblATMID1").val(res[0].atM1ID);
                $("#lblCity").val(res[0].city);
                $("#lblState").val(res[0].statename);
                $("#lblSiteID").val(res[0].siteid);
                $("#lblAddress").val(res[0].address);
                $("#cmbClient").val(res[0].clientsite);
                $("#ddlSites").val(res[0].panelsrno);
                $("#VisitDate").val(res[0].strvisitdate);
                $("#cmbMainPanel").val(res[0].mainpanelfunctional);
                $("#cmbDVR").val(res[0].dvr);
                $("#cmbHDDAvailable").val(res[0].hdD90DAYSFOOTAGE);
                $("#cmbFirePanel").val(res[0].camerA1);
                $("#cmbIntrusionPanel").val(res[0].camerA2);
                $("#cmbATMBranchLockerSmokeSensor").val(res[0].camerA3);
                $("#cmbATMBranchLockerPIRSensor").val(res[0].panicalarmswitch);
                $("#cmbATMBranchGlassBreakSensor").val(res[0].hooter);
                $("#cmbATMMachineDoorVibrationThermalRemovalsensor").val(res[0].twowaycommunicaton);
                $("#cmbBranchATM").val(res[0].smokedetector);
                $("#cmbsounder").val(res[0].glassdoorsensor);
                $("#cmbmanual").val(res[0].backroomdoorkeypad);
                $("#cmbBranchPanic").val(res[0].emllock);
                $("#cmbserverroom").val(res[0].ups);
                $("#cmbLockerdoor").val(res[0].atmsensorinstalled);
                $("#cmbATMbranch").val(res[0].hooddoorsensorinstalled);
                $("#cmbsiteonline").val(res[0].Chest_Door_sensor_Installed);
                $("#cmbdeskserver").val(res[0].Temperature_sensor_Installed);
                $("#cmbBattery_Backup").val(res[0].batterybackup);
                $("#FinalRemark").val(res[0].finalremark);
                $("#EngineerName").val(res[0].engineername);
                $("#ContactNo").val(res[0].contactno);
                $("#CustomerName").val(res[0].customername);
                $("#EmployeeCode").val(res[0].employeecode);
                $("#EmployeeContactNo").val(res[0].employeecontactno);
                $("#ddlTypeService").val(res[0].servicetype);
                $("#cmbSitetype").val(res[0].sitetype);
                $("#cmbintrusionSystem").val(res[0].intrusionsystem);
                $("#cmbFireSystem").val(res[0].firesystem);
                $("#cmbCCTVSytem").val(res[0].cctvsystem);
                $("#ddlZone").val(res[0].zone);
                $("#ddlZone_No").val(res[0].zoneno);
                LoadSiteAsClientwise();
            }
        });
    }
}

function Save() {
    if ($('#ddlSites').val() == -1) {
        alert("Please Select Site");
        $('#ddlSites').focus();
        return false;
    }

    if ($('#VisitDate').val() == "") {
        alert("Please Enter visit Date");
        $('#VisitDate').focus();
        return false;
    }

    var strReportFromDate = $('#VisitDate').val();

    $.ajax({
        url: "/PMC/InsertPMC",
        type: "GET",
        data: {
            TranNo: UserCode,
            Client_Site: $("#cmbClient").val(),
            PanelSrNo: $("#ddlSites").val(),
            VisitDate: strReportFromDate,
            Main_Panel_functional: $("#cmbMainPanel").val(),
            DVR: $("#cmbDVR").val(),
            HDD90_days_footage: $("#cmbHDDAvailable").val(),
            Camera1: $("#cmbFirePanel").val,
            Camera2: $("#cmbIntrusionPanel").val(),
            Camera3: $("#cmbATMBranchLockerSmokeSensor").val(),
            Panic_Alarm_Switch: $("#cmbATMBranchLockerPIRSensor").val(),
            Hooter: $("#cmbATMBranchGlassBreakSensor").val(),
            Twoway_Communicaton: $("#cmbATMMachineDoorVibrationThermalRemovalsensor").val(),
            Smoke_detector: $("#cmbBranchATM").val(),
            Glass_Door_Sensor: $("#cmbsounder").val(),
            Backroom_Door_Key_pad: $("#cmbmanual").val(),
            EML_Lock: $("#cmbBranchPanic").val(),
            UPS: $("#cmbserverroom").val(),
            ATM_Sensor_Installed: $("#cmbLockerdoor").val(),
            Hood_Door_Sensor_Installed: $("#cmbATMbranch").val(),
            Chest_Door_sensor_Installed: $("#cmbsiteonline").val(),
            Temperature_sensor_Installed: $("#cmbdeskserver").val(),
            Battery_Backup: $("#cmbBattery_Backup").val(),
            FinalRemark: $("#FinalRemark").val(),
            EngineerName: $("#EngineerName").val(),
            ContactNo: $("#ContactNo").val(),
            CustomerName: $("#CustomerName").val(),
            EmployeeCode: $("#EmployeeCode").val(),
            EmployeeContactNo: $("#EmployeeContactNo").val(),
            ServiceType: $("#ddlTypeService").val(),
            Sitetype: $("#cmbSitetype").val(),
            IntrusionSystem: $("#cmbintrusionSystem").val(),
            FireSystem: $("#cmbFireSystem").val(),
            CCTVSystem: $("#cmbCCTVSytem").val(),
            Zone: $("#ddlZone").val(),
            Zone_No: $("#ddlZone_No").val(),
            CameraNo: $("#ddlCamera").val(),
            UserCode: sessionStorage.getItem('GlobalLogin')
        },
        success: function (res) {
            if (res.success) {
                alert(res.message);
                window.location.href = "/PMC/PMC?t=" + new Date().getTime();
            }
            else {
                alert(res.message);
            }
        },
        error: function () {
            alert("Something went wrong.");
            $("#txtComment").focus();

        }
    });
}

function LoadSiteAsClientwise() {

    $.ajax({
        url: "/PMC/LoadSiteComboAsClient",
        type: "GET",
        data: {
            Client_site: $("#clientDropdown").val()
        },
        success: function (response) {
            var ddl = $("#ddlSites");
            ddl.empty();
            ddl.append($("<option>", {
                value: "0",
                text: "All"
            }));
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.srno,
                        text: item.sitename
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load Site.");
        }
    });
}

$('#ddlSites').change(function () {
    $.ajax({
        url: "/PMC/getloadforupdate",
        type: "GET",
        data: {
            id: $('#ddlSites').val()
        },
        success: function (res) {
            $("#lblBranch").val(res[0].branchcode);
            $("#lblATMID1").val(res[0].atM1ID);
            $("#lblCity").val(res[0].city);
            $("#lblState").val(res[0].statename);
            $("#lblSiteID").val(res[0].siteid);
            $("#lblAddress").val(res[0].address);
        }
    });
});

function GetTypeService() {

    $.ajax({
        url: "/PMC/LoadServiceTypeList",
        type: "GET",
        success: function (response) {
            var ddl = $("#ddlTypeService");
            ddl.empty();
            ddl.append($("<option>", {
                value: " ",
                text: "Select Service Type"
            }));
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.name,
                        text: item.name
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load data.");
        }
    });
}

function GetSiteType() {

    $.ajax({
        url: "/PMC/LoadSiteType",
        type: "GET",
        success: function (response) {
            var ddl = $("#cmbSitetype");
            ddl.empty();
            ddl.append($("<option>", {
                value: " ",
                text: "Select Site Type"
            }));
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.name,
                        text: item.name
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load data.");
        }

    });

}

function GetIntrusionSystem() {

    $.ajax({
        url: "/PMC/getPanelTypeList",
        type: "GET",
        success: function (response) {
            var ddl = $("#cmbintrusionSystem");
            ddl.empty();
            ddl.append($("<option>", {
                value: " ",
                text: "Select Intrusion System"
            }));
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.panelmodel,
                        text: item.panelmodel
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load data.");
        }

    });
}

function GetFireSystem() {

    $.ajax({
        url: "/PMC/getFireSystem",
        type: "GET",
        success: function (response) {
            var ddl = $("#cmbFireSystem");
            ddl.empty();
            ddl.append($("<option>", {
                value: " ",
                text: "Select Fire System"
            }));
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.name,
                        text: item.name
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load data.");
        }

    });
}

function GetCCTVSystem() {

    $.ajax({
        url: "/PMC/GetDVRModel",
        type: "GET",
        success: function (response) {
            var ddl = $("#cmbCCTVSytem");
            ddl.empty();
            ddl.append($("<option>", {
                value: " ",
                text: "Select CCTV System"
            }));
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.dvrmodel,
                        text: item.dvrmodel
                    })
                );
            });
        },
        error: function () {
            alert("Unable to load data.");
        }

    });
}

function GenerateExcel() {

    $.ajax({
        url: "/PMC/GeneratePMCExcel",
        type: "GET",
        data: {
            id: UserCode
        },

        success: function (response) {

            console.log("API Response:", response);

            if (response.success === true) {

                // Create hidden download link
                var link = document.createElement("a");

                link.href = response.pdfUrl;
                link.download = response.pdfUrl;

                document.body.appendChild(link);

                // Start automatic download
                link.click();

                // Remove link
                document.body.removeChild(link);

            }
            else {

                alert(
                    response.message ||
                    "Unable to generate PMC report."
                );
            }
        },

        error: function (xhr, status, error) {

            alert("Unable to generate PMC report.");
        }
    });
}