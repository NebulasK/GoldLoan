
$(document).ready(function ()
{

    $.each(clientList, function (index, clientCode)
    {
        loadClientSummaryData(clientCode);
    });

});

function loadClientSummaryData(clientCode) {

    $.ajax({
        url: '/ClientSummary/GetClientSummaryCountData',
        type: 'GET',
        data: {
            clientCode: clientCode
        },
        success: function (res)
        {

            $("#totalSites_" + clientCode).text(res.totalSites);
            $("#dvrOnline_" + clientCode).text(res.dvrOnline);
            $("#dvrOffline_" + clientCode).text(res.dvrOffline);
            $("#panelOnline_" + clientCode).text(res.panelOnline);
            $("#panelOffline_" + clientCode).text(res.panelOffline);
            $("#hddFail_" + clientCode).text(res.hddFail);
        },
        error: function (xhr)
        {

            console.error(
                "Error loading client summary:",xhr.responseText
            );

        }

    });

}

// DVR ONLINE
$(document).on( "click", "[id^='dvrOnlineMoreInfo_']",
    function (e) {e.preventDefault();
        var clientCode =this.id.replace("dvrOnlineMoreInfo_", "");
        sessionStorage.setItem("MoreInfoClientName", clientCode );
        sessionStorage.setItem("MoreInfoStatus","1");
        window.location.href = "/Dashboard/DVRMoreInfo?t=" +  new Date().getTime();
    }
);

// DVR OFFLINE
$(document).on("click","[id^='dvrOfflineMoreInfo_']",
    function (e) { e.preventDefault();

        var clientCode =this.id.replace("dvrOfflineMoreInfo_", "");
        sessionStorage.setItem( "MoreInfoClientName",clientCode);
        sessionStorage.setItem("MoreInfoStatus","0");
        window.location.href =  "/Dashboard/DVRMoreInfo?t=" + new Date().getTime();
    }
);

// Panel ONLINE
$(document).on("click", "[id^='panelOnlineMoreInfo_']",
    function (e) { e.preventDefault();
        var clientCode =this.id.replace("panelOnlineMoreInfo_", "");
        sessionStorage.setItem( "MoreInfoClientName", clientCode );
        sessionStorage.setItem("MoreInfoStatus","1");
        window.location.href = "/ClientSummary/PanelMoreInfo?t=" + new Date().getTime();
    }
);

// Panel OFFLINE
$(document).on("click","[id^='panelOfflineMoreInfo_']",
    function (e) { e.preventDefault();
        var clientCode = this.id.replace("panelOfflineMoreInfo_", "");
        sessionStorage.setItem( "MoreInfoClientName",clientCode);
        sessionStorage.setItem("MoreInfoStatus", "0" );
        window.location.href = "/ClientSummary/PanelMoreInfo?t=" + new Date().getTime();
    }
);

// HDD FAIL
$(document).on( "click", "[id^='hddFailMoreInfo_']",
    function (e) {e.preventDefault();
        var clientCode = this.id.replace("hddFailMoreInfo_", "");
        sessionStorage.setItem("MoreInfoClientName", clientCode );
        window.location.href = "/DVRHealth/HDDFailMoreInfo?t=" + new Date().getTime();
    }
);
