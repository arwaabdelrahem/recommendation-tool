// // const socket = io("", {
// //   // path: "/call-center/"
// // });
// // When click Process
// // transcript
// $(document).ready(function () {
//   //   $("#transcript").prop("disabled", true);
//   //   $("#media_file").on("change", function () {
//   //     //   var fileEmpty = $('#media_file').get(0).files.length === 0;
//   //     //   if ( !fileEmpty ) {
//   //     //       $('#transcript').prop('disabled', false);
//   //     //   } else {
//   //     //       $('#transcript').prop('disabled', true);
//   //     //   }
//   // });
//   console.log("file changed");
// });

// document.getElementById("transcript").onclick = function (e) {
//   $("#transcript").hide();
//   $("#processing-btn").show();
//   $(".event-upload").show();
// };

// // Sockets Events
// // socket.on("file-upload-started", function () {
// //   $("#transcript").hide();
// //   $("#processing-btn").show();
// //   $(".event-upload").show();
// // });

// // socket.on("media-converting-started", function () {
// //   $(".event-upload .event-upload-loader").hide();
// //   $(".event-upload .event-tic").show();

// //   $(".event-convert").show();
// // });

// // socket.on("event-transcription-started", function () {
// //   $(".event-convert .event-convert-loader").hide();
// //   $(".event-convert .event-tic").show();

// //   $(".event-upload .event-upload-loader").hide();
// //   $(".event-upload .event-tic").show();

// //   $(".event-transcript").show();
// // });

// // socket.on("analysis-strated", function () {
// //   $(".event-transcript .event-transcript-loader").hide();
// //   $(".event-transcript .event-tic").show();

// //   $(".event-gpt").show();
// // });

// // socket.on("analysis-done", function (callId) {
// //   $(".event-gpt .event-gpt-loader").hide();
// //   $(".event-gpt .event-tic").show();

// //   $(".event").hide();
// //   $("#transcript").show();
// //   $("#processing-btn").hide();
// //   $("#success-msg").show();
// //   //document.getElementById('success-msg').innerHTML += '<div class="alert alert-success" style="padding:4px 10px 4px 10px; font-size:13px" role="alert">Processing completed successfully, check <a href="/call-center/call/'+callId.callID+'">call information</a></div>';
// //   document.getElementById("success-msg").innerHTML +=
// //     '<div class="alert alert-success" style="padding:4px 10px 4px 10px; font-size:13px" role="alert">Processing completed successfully, check <a href="/call/' +
// //     callId.callID +
// //     '">call information</a></div>';
// // });

// /**
//  * Delete Alert
//  * @param {*} button
//  */
// function showAlert(button) {
//   recordId = button.getAttribute("data-id");
//   if (confirm("Are you sure you want to delete this record?")) {
//     fetch("/call-center/api/v1/delete", {
//       // Delete request to your Node.js backend
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({ id: recordId }),
//     })
//       .then((response) => response.json())
//       .then((data) => {
//         console.log("Delete Success:", data);
//         location.reload();
//       })
//       .catch((error) => console.error("Error:", error));
//   } else {
//     console.log("Delete action canceled.");
//   }
// }
