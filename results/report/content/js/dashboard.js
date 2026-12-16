/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 10.0, "KoPercent": 90.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.065, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "https://petstore.octoperf.com/actions/Catalog.action?viewProduct=&productId=FI-SW-01"], "isController": false}, {"data": [0.0, 500, 1500, "09_ClickContinue"], "isController": true}, {"data": [0.0, 500, 1500, "02_EnterTheStore"], "isController": true}, {"data": [0.0, 500, 1500, "03_ClickSignin"], "isController": true}, {"data": [0.0, 500, 1500, "https://petstore.octoperf.com/actions/Catalog.action"], "isController": false}, {"data": [0.0, 500, 1500, "06_ClickProductID"], "isController": true}, {"data": [0.0, 500, 1500, "https://petstore.octoperf.com/actions/Account.action;jsessionid=9E3CD9A92E8D07844897F17E8D4AC8C7?signonForm="], "isController": false}, {"data": [0.0, 500, 1500, "04_ClickLogin"], "isController": true}, {"data": [0.0, 500, 1500, "07_ClickAddToCart"], "isController": true}, {"data": [0.0, 500, 1500, "https://petstore.octoperf.com/actions/Catalog.action?viewCategory=&categoryId=FISH"], "isController": false}, {"data": [0.0, 500, 1500, "https://petstore.octoperf.com/actions/Order.action?newOrderForm="], "isController": false}, {"data": [0.0, 500, 1500, "https://petstore.octoperf.com/actions/Cart.action?addItemToCart=&workingItemId=EST-1"], "isController": false}, {"data": [0.65, 500, 1500, "https://petstore.octoperf.com/"], "isController": false}, {"data": [0.0, 500, 1500, "08_ClickCheckout"], "isController": true}, {"data": [0.0, 500, 1500, "https://petstore.octoperf.com/actions/Account.action"], "isController": false}, {"data": [0.0, 500, 1500, "05_ClickFish"], "isController": true}, {"data": [0.0, 500, 1500, "10_ClickConfirm"], "isController": true}, {"data": [0.0, 500, 1500, "https://petstore.octoperf.com/actions/Order.action"], "isController": false}, {"data": [0.0, 500, 1500, "https://petstore.octoperf.com/actions/Order.action?newOrder=&confirmed=true"], "isController": false}, {"data": [0.65, 500, 1500, "01_LaunchApplication"], "isController": true}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 100, 90, 90.0, 245.58999999999997, 149, 1470, 213.0, 447.3000000000011, 607.75, 1466.339999999998, 1.7199270750920161, 1.7491523984383062, 1.0626932230573423], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["https://petstore.octoperf.com/actions/Catalog.action?viewProduct=&productId=FI-SW-01", 10, 10, 100.0, 210.1, 152, 275, 216.5, 274.4, 275.0, 275.0, 0.21788391145197838, 0.21192614824821335, 0.11809137778891407], "isController": false}, {"data": ["09_ClickContinue", 10, 10, 100.0, 193.29999999999998, 154, 234, 198.5, 233.3, 234.0, 234.0, 0.2175473709400222, 0.21117391280701373, 0.24495324091195858], "isController": true}, {"data": ["02_EnterTheStore", 10, 10, 100.0, 180.20000000000002, 149, 215, 166.5, 214.9, 215.0, 215.0, 0.21781746896101067, 0.21186152254410806, 0.11124857057285994], "isController": true}, {"data": ["03_ClickSignin", 10, 10, 100.0, 189.60000000000002, 151, 227, 192.0, 225.9, 227.0, 227.0, 0.2175331738090059, 0.2209321296497716, 0.12299971448770938], "isController": true}, {"data": ["https://petstore.octoperf.com/actions/Catalog.action", 10, 10, 100.0, 180.20000000000002, 149, 215, 166.5, 214.9, 215.0, 215.0, 0.21782221350933367, 0.21186613735868784, 0.11125099381384913], "isController": false}, {"data": ["06_ClickProductID", 10, 10, 100.0, 210.1, 152, 275, 216.5, 274.4, 275.0, 275.0, 0.21788391145197838, 0.21192614824821335, 0.11809137778891407], "isController": true}, {"data": ["https://petstore.octoperf.com/actions/Account.action;jsessionid=9E3CD9A92E8D07844897F17E8D4AC8C7?signonForm=", 10, 10, 100.0, 189.60000000000002, 151, 227, 192.0, 225.9, 227.0, 227.0, 0.2175331738090059, 0.2209321296497716, 0.12299971448770938], "isController": false}, {"data": ["04_ClickLogin", 10, 10, 100.0, 187.6, 154, 223, 173.0, 222.9, 223.0, 223.0, 0.21764680276846735, 0.21169552300526706, 0.1757752987202368], "isController": true}, {"data": ["07_ClickAddToCart", 10, 10, 100.0, 204.1, 153, 279, 221.0, 273.6, 279.0, 279.0, 0.2179076507376174, 0.21131083709224033, 0.11810424429626724], "isController": true}, {"data": ["https://petstore.octoperf.com/actions/Catalog.action?viewCategory=&categoryId=FISH", 10, 10, 100.0, 193.89999999999998, 154, 241, 192.5, 239.0, 241.0, 241.0, 0.2177842629091622, 0.21182922447023977, 0.11761200916871746], "isController": false}, {"data": ["https://petstore.octoperf.com/actions/Order.action?newOrderForm=", 10, 10, 100.0, 194.4, 153, 272, 190.5, 267.20000000000005, 272.0, 272.0, 0.21789340654551795, 0.2115098106506297, 0.11384079345883993], "isController": false}, {"data": ["https://petstore.octoperf.com/actions/Cart.action?addItemToCart=&workingItemId=EST-1", 10, 10, 100.0, 204.1, 153, 279, 221.0, 273.6, 279.0, 279.0, 0.2179076507376174, 0.21131083709224033, 0.11810424429626724], "isController": false}, {"data": ["https://petstore.octoperf.com/", 10, 0, 0.0, 701.9, 466, 1470, 605.5, 1433.4, 1470.0, 1470.0, 0.2119317579739324, 0.29285491946593195, 0.10368926830560558], "isController": false}, {"data": ["08_ClickCheckout", 10, 10, 100.0, 194.4, 153, 272, 190.5, 267.20000000000005, 272.0, 272.0, 0.21789340654551795, 0.2115098106506297, 0.11384079345883993], "isController": true}, {"data": ["https://petstore.octoperf.com/actions/Account.action", 10, 10, 100.0, 187.6, 154, 223, 173.0, 222.9, 223.0, 223.0, 0.2176515398846447, 0.21170013059092394, 0.17577912449668082], "isController": false}, {"data": ["05_ClickFish", 10, 10, 100.0, 193.89999999999998, 154, 241, 192.5, 239.0, 241.0, 241.0, 0.2177842629091622, 0.21182922447023977, 0.11761200916871746], "isController": true}, {"data": ["10_ClickConfirm", 10, 10, 100.0, 200.8, 153, 268, 218.0, 264.20000000000005, 268.0, 268.0, 0.217235461516738, 0.2108711413551148, 0.11583062694154193], "isController": true}, {"data": ["https://petstore.octoperf.com/actions/Order.action", 10, 10, 100.0, 193.29999999999998, 154, 234, 198.5, 233.3, 234.0, 234.0, 0.2175473709400222, 0.21117391280701373, 0.24495324091195858], "isController": false}, {"data": ["https://petstore.octoperf.com/actions/Order.action?newOrder=&confirmed=true", 10, 10, 100.0, 200.8, 153, 268, 218.0, 264.20000000000005, 268.0, 268.0, 0.217235461516738, 0.2108711413551148, 0.11583062694154193], "isController": false}, {"data": ["01_LaunchApplication", 10, 0, 0.0, 701.9, 466, 1470, 605.5, 1433.4, 1470.0, 1470.0, 0.21138967572823741, 0.29210585073775, 0.1034240503318818], "isController": true}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["404/Not Found", 90, 100.0, 90.0], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 100, 90, "404/Not Found", 90, "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["https://petstore.octoperf.com/actions/Catalog.action?viewProduct=&productId=FI-SW-01", 10, 10, "404/Not Found", 10, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://petstore.octoperf.com/actions/Catalog.action", 10, 10, "404/Not Found", 10, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://petstore.octoperf.com/actions/Account.action;jsessionid=9E3CD9A92E8D07844897F17E8D4AC8C7?signonForm=", 10, 10, "404/Not Found", 10, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://petstore.octoperf.com/actions/Catalog.action?viewCategory=&categoryId=FISH", 10, 10, "404/Not Found", 10, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["https://petstore.octoperf.com/actions/Order.action?newOrderForm=", 10, 10, "404/Not Found", 10, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["https://petstore.octoperf.com/actions/Cart.action?addItemToCart=&workingItemId=EST-1", 10, 10, "404/Not Found", 10, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://petstore.octoperf.com/actions/Account.action", 10, 10, "404/Not Found", 10, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://petstore.octoperf.com/actions/Order.action", 10, 10, "404/Not Found", 10, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["https://petstore.octoperf.com/actions/Order.action?newOrder=&confirmed=true", 10, 10, "404/Not Found", 10, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
