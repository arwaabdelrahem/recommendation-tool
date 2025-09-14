// $(document).ready(function () {
//   $("#ses-form").on("submit", function (event) {
//     event.preventDefault();
//     console.log("form submitted");

//     const employeeJson = document.querySelector(
//       "textarea[name='employeeJson']"
//     ).value;

//     UploadAndProcess(employeeJson);
//   });

//   /**
//    * Process uploaded files
//    *
//    * @param {*} formData
//    */
//   async function UploadAndProcess(employeeJson) {
//     const processBtn = document.getElementById("transcript");
//     const processingBtn = document.getElementById("processing-btn");
//     const successMsg = document.getElementById("success-msg");

//     try {
//       const response = await fetch("/recommend", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ employeeJson }),
//       });

//       const data = await response.json();

//       // render results in same page
//       successMsg.style.display = "block";
//       successMsg.innerText = JSON.stringify(data, null, 2);
//     } catch (err) {
//       successMsg.style.display = "block";
//       successMsg.innerText = "❌ Error: " + err.message;
//     } finally {
//       // always restore buttons
//       processBtn.style.display = "inline-block";
//       processingBtn.style.display = "none";
//     }
//     // $.ajax({
//     //   type: "POST",
//     //   //url: "../call-center/upload",
//     //   url: "../recommend",
//     //   data: JSON.stringify({ employeeJson }),
//     //   body: JSON.stringify({ employeeJson }),
//     //   contentType: false,
//     //   processData: false,
//     // }).done(function (data) {
//     //   console.log(data);
//     //   if (data.success) {
//     //     console.log("upload complete");
//     //     initializeDirectorySubmit();
//     //     $("#validations").hide();
//     //     changeProgressBar("#totalResults", data.percentage, data.text);
//     //   } else {
//     //     // resetDirectorySubmit();
//     //     $("#validations").text(data.error).show();
//     //   }
//     // });
//   }
// });
