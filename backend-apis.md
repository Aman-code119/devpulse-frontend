\# DevPulse Backend API Access \& Role Rules



Base URL: http://localhost:8081

Auth Header (for protected endpoints): Authorization: Bearer <accessToken>

Token Refresh Endpoint: POST /checklog/refresh-token



STRICT RULE:

Use ONLY the endpoints listed below and the exact request/response DTO fields defined in the OpenAPI/Swagger JSON pasted below this section. Do NOT invent extra endpoints or fields.

{
  "openapi": "3.1.0",
  "info": {
    "title": "DevPulse API",
    "description": "DevPulse Monitoring System APIs",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "http://localhost:8081",
      "description": "Generated server url"
    }
  ],
  "security": [
    {
      "BearerAuth": []
    }
  ],
  "paths": {
    "/checklog/refresh-token": {
      "post": {
        "tags": [
          "monitor-log-controller"
        ],
        "operationId": "refreshToken",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/RefreshTokenRequestDTO"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "object"
                }
              }
            }
          }
        }
      }
    },
    "/api/trial/check": {
      "post": {
        "tags": [
          "trial-check-controller"
        ],
        "operationId": "trialCheck",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/TrialCheckRequestDTO"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "$ref": "#/components/schemas/ApiResponseTrialCheckResponseDTO"
                }
              }
            }
          }
        }
      }
    },
    "/RequestForApi/addApi": {
      "post": {
        "tags": [
          "request-monitoring-api-controller"
        ],
        "operationId": "addApi",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/MonitoringApiRequestDTO"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/Create/verifyOTP": {
      "post": {
        "tags": [
          "user-controller"
        ],
        "operationId": "verifyOtpRequest",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/verifyOTPRequestDTO"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/Create/send-register-otp": {
      "post": {
        "tags": [
          "user-controller"
        ],
        "operationId": "sendRegsiterOtp",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/SendRegisterOtpRequestDTO"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/Create/request-forgot-Password": {
      "post": {
        "tags": [
          "user-controller"
        ],
        "operationId": "requestResetPassword",
        "parameters": [
          {
            "name": "request",
            "in": "query",
            "required": true,
            "schema": {
              "$ref": "#/components/schemas/passwordResetRequestDTO"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/Create/newUser": {
      "post": {
        "tags": [
          "user-controller"
        ],
        "description": "Create new User",
        "operationId": "createUser",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/createUserDTO"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "$ref": "#/components/schemas/ApiResponseLoginResponseDTO"
                }
              }
            }
          }
        }
      }
    },
    "/Create/logout": {
      "post": {
        "tags": [
          "user-controller"
        ],
        "operationId": "logout",
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/Create/login": {
      "post": {
        "tags": [
          "user-controller"
        ],
        "operationId": "login",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/LoginDTO"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "object"
                }
              }
            }
          }
        }
      }
    },
    "/Create/change-password": {
      "post": {
        "tags": [
          "user-controller"
        ],
        "operationId": "changePassword",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/changePasswordRequestDTO"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "$ref": "#/components/schemas/ApiResponseString"
                }
              }
            }
          }
        }
      }
    },
    "/checklog/user/updateApi/{apiId}": {
      "patch": {
        "tags": [
          "monitor-log-controller"
        ],
        "operationId": "updateApi",
        "parameters": [
          {
            "name": "apiId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "format": "int64"
            }
          }
        ],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/ApiUpdateDTO"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/checklog/admin/userStatus/{userId}/{status}": {
      "patch": {
        "tags": [
          "monitor-log-controller"
        ],
        "operationId": "userStatus",
        "parameters": [
          {
            "name": "userId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "format": "int64"
            }
          },
          {
            "name": "status",
            "in": "query",
            "required": true,
            "schema": {
              "type": "string",
              "enum": [
                "ACTIVATE",
                "DEACTIVATE"
              ]
            }
          }
        ],
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/RequestForApi/{ApiId}/status": {
      "patch": {
        "tags": [
          "request-monitoring-api-controller"
        ],
        "description": "Manually API ko Active / Inactive set krna",
        "operationId": "deactivateApi",
        "parameters": [
          {
            "name": "ApiId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "format": "int64"
            }
          },
          {
            "name": "status",
            "in": "query",
            "required": true,
            "schema": {
              "type": "boolean"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/Create/updateProfile": {
      "patch": {
        "tags": [
          "user-controller"
        ],
        "operationId": "updateProfile",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/UpdateUserProfilerequestDTO"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/checklog/user/monitorlog/{ApiId}": {
      "get": {
        "tags": [
          "monitor-log-controller"
        ],
        "summary": "List of all logs ko monitor krna",
        "operationId": "historyLog",
        "parameters": [
          {
            "name": "ApiId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "format": "int64"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/checklog/user/getAlerts/{status}": {
      "get": {
        "tags": [
          "monitor-log-controller"
        ],
        "description": "All OPEN status ki api ko dakhna",
        "operationId": "openAlerts",
        "parameters": [
          {
            "name": "status",
            "in": "query",
            "required": true,
            "schema": {
              "type": "string",
              "enum": [
                "OPEN",
                "RESOLVED"
              ]
            }
          }
        ],
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/checklog/user/dashboard": {
      "get": {
        "tags": [
          "monitor-log-controller"
        ],
        "summary": "User apna Dashboard dakhta h",
        "operationId": "dashboard",
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/checklog/user/current-monitoring/{ApiId}": {
      "get": {
        "tags": [
          "monitor-log-controller"
        ],
        "summary": "current monitoring log dakhna",
        "operationId": "liveLog",
        "parameters": [
          {
            "name": "ApiId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "format": "int64"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/checklog/user/apis": {
      "get": {
        "tags": [
          "monitor-log-controller"
        ],
        "operationId": "getUserApis",
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "$ref": "#/components/schemas/ApiResponseListMonitoringApiResponseDTO"
                }
              }
            }
          }
        }
      }
    },
    "/checklog/admin/userDetail/{userId}": {
      "get": {
        "tags": [
          "monitor-log-controller"
        ],
        "operationId": "getUserDetailByUserId",
        "parameters": [
          {
            "name": "userId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "format": "int64"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/checklog/admin/trials": {
      "get": {
        "tags": [
          "monitor-log-controller"
        ],
        "operationId": "getAllTrials",
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "array",
                  "items": {
                    "$ref": "#/components/schemas/TrialUsage"
                  }
                }
              }
            }
          }
        }
      }
    },
    "/checklog/admin/getAllUsers": {
      "get": {
        "tags": [
          "monitor-log-controller"
        ],
        "operationId": "getAllUsers",
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/checklog/admin/dashboard": {
      "get": {
        "tags": [
          "monitor-log-controller"
        ],
        "operationId": "adminDashboard",
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/Create/getProfile": {
      "get": {
        "tags": [
          "user-controller"
        ],
        "operationId": "getProfile",
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "/checklog/deleteApi/{apiId}": {
      "delete": {
        "tags": [
          "monitor-log-controller"
        ],
        "operationId": "deleteApi",
        "parameters": [
          {
            "name": "apiId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "format": "int64"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "*/*": {
                "schema": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "RefreshTokenRequestDTO": {
        "type": "object",
        "properties": {
          "refreshToken": {
            "type": "string"
          }
        }
      },
      "TrialCheckRequestDTO": {
        "type": "object",
        "properties": {
          "url": {
            "type": "string"
          },
          "method": {
            "type": "string",
            "enum": [
              "GET",
              "POST",
              "PUT",
              "PATCH",
              "DELETE"
            ]
          },
          "headers": {
            "type": "object",
            "additionalProperties": {
              "type": "string"
            }
          },
          "requestBody": {
            "type": "string"
          },
          "expectedStatusCode": {
            "type": "integer",
            "format": "int32"
          }
        }
      },
      "ApiResponseTrialCheckResponseDTO": {
        "type": "object",
        "properties": {
          "sucess": {
            "type": "boolean"
          },
          "message": {
            "type": "string"
          },
          "data": {
            "$ref": "#/components/schemas/TrialCheckResponseDTO"
          },
          "timeStamp": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "TrialCheckResponseDTO": {
        "type": "object",
        "properties": {
          "status": {
            "type": "string",
            "enum": [
              "UP",
              "DOWN",
              "UNKNOWN"
            ]
          },
          "suggestion": {
            "type": "string"
          },
          "reason": {
            "type": "string"
          },
          "statusCode": {
            "type": "integer",
            "format": "int32"
          },
          "responseTime": {
            "type": "integer",
            "format": "int64"
          },
          "checksUsed": {
            "type": "integer",
            "format": "int32"
          },
          "checksRemaining": {
            "type": "integer",
            "format": "int32"
          },
          "responseBody": {
            "type": "string"
          }
        }
      },
      "MonitoringApiRequestDTO": {
        "type": "object",
        "properties": {
          "apiName": {
            "type": "string",
            "minLength": 1
          },
          "url": {
            "type": "string",
            "minLength": 1
          },
          "method": {
            "type": "string",
            "enum": [
              "GET",
              "POST",
              "PUT",
              "PATCH",
              "DELETE"
            ]
          },
          "monitoringInterval": {
            "type": "integer",
            "format": "int32"
          },
          "headers": {
            "type": "object",
            "additionalProperties": {
              "type": "string"
            }
          },
          "requestBody": {
            "type": "string"
          },
          "expectedStatusCode": {
            "type": "integer",
            "format": "int32",
            "maximum": 599,
            "minimum": 100
          }
        },
        "required": [
          "apiName",
          "method",
          "url"
        ]
      },
      "verifyOTPRequestDTO": {
        "type": "object",
        "properties": {
          "email": {
            "type": "string"
          },
          "otp": {
            "type": "string"
          },
          "newPassword": {
            "type": "string"
          }
        }
      },
      "SendRegisterOtpRequestDTO": {
        "type": "object",
        "properties": {
          "email": {
            "type": "string",
            "format": "email",
            "minLength": 1
          }
        },
        "required": [
          "email"
        ]
      },
      "passwordResetRequestDTO": {
        "type": "object",
        "properties": {
          "email": {
            "type": "string"
          }
        }
      },
      "createUserDTO": {
        "type": "object",
        "properties": {
          "name": {
            "type": "string",
            "minLength": 1
          },
          "email": {
            "type": "string",
            "format": "email",
            "minLength": 1
          },
          "password": {
            "type": "string",
            "minLength": 1
          },
          "otp": {
            "type": "string",
            "minLength": 1
          }
        },
        "required": [
          "email",
          "name",
          "otp",
          "password"
        ]
      },
      "ApiResponseLoginResponseDTO": {
        "type": "object",
        "properties": {
          "sucess": {
            "type": "boolean"
          },
          "message": {
            "type": "string"
          },
          "data": {
            "$ref": "#/components/schemas/LoginResponseDTO"
          },
          "timeStamp": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "LoginResponseDTO": {
        "type": "object",
        "properties": {
          "role": {
            "type": "string"
          },
          "email": {
            "type": "string"
          },
          "accessToken": {
            "type": "string"
          },
          "refreshToken": {
            "type": "string"
          },
          "mustChangePassword": {
            "type": "boolean"
          }
        }
      },
      "LoginDTO": {
        "type": "object",
        "properties": {
          "email": {
            "type": "string",
            "format": "email",
            "minLength": 1
          },
          "password": {
            "type": "string",
            "minLength": 1
          }
        },
        "required": [
          "email",
          "password"
        ]
      },
      "changePasswordRequestDTO": {
        "type": "object",
        "properties": {
          "currentPassword": {
            "type": "string"
          },
          "newPassword": {
            "type": "string"
          },
          "confirmPassword": {
            "type": "string"
          }
        }
      },
      "ApiResponseString": {
        "type": "object",
        "properties": {
          "sucess": {
            "type": "boolean"
          },
          "message": {
            "type": "string"
          },
          "data": {
            "type": "string"
          },
          "timeStamp": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "ApiUpdateDTO": {
        "type": "object",
        "properties": {
          "url": {
            "type": "string"
          },
          "apiName": {
            "type": "string"
          },
          "monitoringInterval": {
            "type": "integer",
            "format": "int32"
          },
          "method": {
            "type": "string",
            "enum": [
              "GET",
              "POST",
              "PUT",
              "PATCH",
              "DELETE"
            ]
          }
        }
      },
      "UpdateUserProfilerequestDTO": {
        "type": "object",
        "properties": {
          "name": {
            "type": "string"
          },
          "profileImageUrl": {
            "type": "string"
          }
        }
      },
      "ApiResponseListMonitoringApiResponseDTO": {
        "type": "object",
        "properties": {
          "sucess": {
            "type": "boolean"
          },
          "message": {
            "type": "string"
          },
          "data": {
            "type": "array",
            "items": {
              "$ref": "#/components/schemas/MonitoringApiResponseDTO"
            }
          },
          "timeStamp": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "MonitoringApiResponseDTO": {
        "type": "object",
        "properties": {
          "apiName": {
            "type": "string"
          },
          "url": {
            "type": "string"
          },
          "method": {
            "type": "string",
            "enum": [
              "GET",
              "POST",
              "PUT",
              "PATCH",
              "DELETE"
            ]
          },
          "monitoringInterval": {
            "type": "integer",
            "format": "int32"
          },
          "isActive": {
            "type": "boolean"
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          },
          "currentStatus": {
            "type": "string",
            "enum": [
              "UP",
              "DOWN",
              "UNKNOWN"
            ]
          },
          "headers": {
            "type": "object",
            "additionalProperties": {
              "type": "string"
            }
          },
          "requestBody": {
            "type": "string"
          },
          "expectedStatusCode": {
            "type": "integer",
            "format": "int32"
          },
          "id": {
            "type": "integer",
            "format": "int64"
          }
        }
      },
      "TrialUsage": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "format": "int64"
          },
          "ipAddress": {
            "type": "string"
          },
          "testedUrl": {
            "type": "string"
          },
          "method": {
            "type": "string",
            "enum": [
              "GET",
              "POST",
              "PUT",
              "PATCH",
              "DELETE"
            ]
          },
          "status": {
            "type": "string",
            "enum": [
              "UP",
              "DOWN",
              "UNKNOWN"
            ]
          },
          "statusCode": {
            "type": "integer",
            "format": "int32"
          },
          "responseTime": {
            "type": "integer",
            "format": "int64"
          },
          "reason": {
            "type": "string"
          },
          "suggestion": {
            "type": "string"
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      }
    },
    "securitySchemes": {
      "BearerAuth": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT"
      }
    }
  }
}
## Free Trial APIs (Public — No Auth)
- **POST `/api/trial/check`**
  - Request: `{ "url": "https://example.com", "method": "GET" }`
  - Success (200 OK): `{ "sucess": true, "message": "...", "data": { "status": "UP", "statusCode": 200, "responseTime": 120, "reason": "...", "suggestion": "...", "checksUsed": 1, "checksRemaining": 4 } }`
  - Limit Exceeded (429 Too Many Requests): `{ "message": "Free trial limit (5 checks) reached. Please sign in to continue.", "statusCode": 429 }`

## Google OAuth2 Flow
- Login trigger URL: `http://localhost:8081/oauth2/authorization/google`
- Backend redirects after login to: `http://localhost:5173/oauth2/callback?accessToken=<JWT>&refreshToken=<REFRESH>&role=<ROLE>`

## Admin Trial Activity (Role: ADMIN)
- **GET `/checklog/admin/trials`**
  - Returns list of `TrialUsage`: `id`, `ipAddress`, `testedUrl`, `method`, `status`, `statusCode`, `responseTime`, `reason`, `suggestion`, `createdAt`