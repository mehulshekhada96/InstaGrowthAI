# API Comparison Results

## Summary
- Total Requests: 11
- Completed Requests: 377
- Total Success: 278
- Total Failures: 9
- Timestamp: 2025-04-01T10:25:35.393Z

## Route: /getFleetCarrier

### Role: admin
- Success: 1
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{
  "carrier": "65bc7aa4d8b2023598a01f1c"
}
```

### Role: carrier
- Success: 1
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{
  "carrier": "65bc7aa4d8b2023598a01f1c"
}
```

### Role: customer
- Success: 1
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{
  "carrier": "65bc7aa4d8b2023598a01f1c"
}
```

### Role: fleetmanager
- Success: 1
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{
  "carrier": "65bc7aa4d8b2023598a01f1c"
}
```

### Role: driver
- Success: 1
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{
  "carrier": "65bc7aa4d8b2023598a01f1c"
}
```

---

## Route: /carrier/getTMSChassis

### Role: carrier
- Success: 11
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "searchTerm": null
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0,
  "searchTerm": null
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1,
  "searchTerm": null
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10,
  "searchTerm": null
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "searchTerm": null
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "skip": 0
}
```

### Role: fleetmanager
- Success: 11
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "searchTerm": null
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0,
  "searchTerm": null
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1,
  "searchTerm": null
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10,
  "searchTerm": null
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "searchTerm": null
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "skip": 0
}
```

### Role: admin
- Success: 11
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "searchTerm": null
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0,
  "searchTerm": null
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1,
  "searchTerm": null
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10,
  "searchTerm": null
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "searchTerm": null
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "skip": 0
}
```

### Role: customer
- Success: 11
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "searchTerm": null
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0,
  "searchTerm": null
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1,
  "searchTerm": null
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10,
  "searchTerm": null
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "searchTerm": null
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "skip": 0
}
```

---

## Route: /get-load-sync-request

### Role: carrier
- Success: 21
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "loadId": "6756afcac6019b1e175f33f6"
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "loadId": "6756afd8c6019b1e175f35a1"
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "loadId": "6756afe9c6019b1e175f3748"
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "loadId": "6756aff6c6019b1e175f38d6"
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afcac6019b1e175f33f6"
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afcac6019b1e175f33f6",
  "loadId": "6756afcac6019b1e175f33f6"
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afcac6019b1e175f33f6",
  "loadId": "6756afd8c6019b1e175f35a1"
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afcac6019b1e175f33f6",
  "loadId": "6756afe9c6019b1e175f3748"
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afcac6019b1e175f33f6",
  "loadId": "6756aff6c6019b1e175f38d6"
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afd8c6019b1e175f35a1"
}
```

#### Test 12
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afd8c6019b1e175f35a1",
  "loadId": "6756afcac6019b1e175f33f6"
}
```

#### Test 13
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afd8c6019b1e175f35a1",
  "loadId": "6756afd8c6019b1e175f35a1"
}
```

#### Test 14
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afd8c6019b1e175f35a1",
  "loadId": "6756afe9c6019b1e175f3748"
}
```

#### Test 15
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afd8c6019b1e175f35a1",
  "loadId": "6756aff6c6019b1e175f38d6"
}
```

#### Test 16
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afe9c6019b1e175f3748"
}
```

#### Test 17
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afe9c6019b1e175f3748",
  "loadId": "6756afcac6019b1e175f33f6"
}
```

#### Test 18
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afe9c6019b1e175f3748",
  "loadId": "6756afd8c6019b1e175f35a1"
}
```

#### Test 19
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afe9c6019b1e175f3748",
  "loadId": "6756afe9c6019b1e175f3748"
}
```

#### Test 20
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afe9c6019b1e175f3748",
  "loadId": "6756aff6c6019b1e175f38d6"
}
```

#### Test 21
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756aff6c6019b1e175f38d6"
}
```

### Role: fleetmanager
- Success: 21
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "loadId": "6756afcac6019b1e175f33f6"
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "loadId": "6756afd8c6019b1e175f35a1"
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "loadId": "6756afe9c6019b1e175f3748"
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "loadId": "6756aff6c6019b1e175f38d6"
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afcac6019b1e175f33f6"
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afcac6019b1e175f33f6",
  "loadId": "6756afcac6019b1e175f33f6"
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afcac6019b1e175f33f6",
  "loadId": "6756afd8c6019b1e175f35a1"
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afcac6019b1e175f33f6",
  "loadId": "6756afe9c6019b1e175f3748"
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afcac6019b1e175f33f6",
  "loadId": "6756aff6c6019b1e175f38d6"
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afd8c6019b1e175f35a1"
}
```

#### Test 12
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afd8c6019b1e175f35a1",
  "loadId": "6756afcac6019b1e175f33f6"
}
```

#### Test 13
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afd8c6019b1e175f35a1",
  "loadId": "6756afd8c6019b1e175f35a1"
}
```

#### Test 14
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afd8c6019b1e175f35a1",
  "loadId": "6756afe9c6019b1e175f3748"
}
```

#### Test 15
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afd8c6019b1e175f35a1",
  "loadId": "6756aff6c6019b1e175f38d6"
}
```

#### Test 16
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afe9c6019b1e175f3748"
}
```

#### Test 17
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afe9c6019b1e175f3748",
  "loadId": "6756afcac6019b1e175f33f6"
}
```

#### Test 18
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afe9c6019b1e175f3748",
  "loadId": "6756afd8c6019b1e175f35a1"
}
```

#### Test 19
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afe9c6019b1e175f3748",
  "loadId": "6756afe9c6019b1e175f3748"
}
```

#### Test 20
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756afe9c6019b1e175f3748",
  "loadId": "6756aff6c6019b1e175f38d6"
}
```

#### Test 21
- Status: ✅ Success
- Payload:
```json
{
  "load_reference_number": "6756aff6c6019b1e175f38d6"
}
```

---

## Route: /load-charge/load-status-count

### Role: carrier
- Success: 19
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "AVAILABLE"
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "PENDING"
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "DISPATCHED"
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "PULLCONTAINER_ARRIVED"
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "PULLCONTAINER_DEPARTED"
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "DELIVERLOAD_ARRIVED"
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "DELIVERLOAD_DEPARTED"
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "DROPCONTAINER_ARRIVED"
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "DROPCONTAINER_DEPARTED"
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "HOOKCONTAINER_ARRIVED"
}
```

#### Test 12
- Status: ✅ Success
- Payload:
```json
{
  "subChargeIds": []
}
```

#### Test 13
- Status: ✅ Success
- Payload:
```json
{
  "subChargeIds": [],
  "chargeStatus": "AVAILABLE"
}
```

#### Test 14
- Status: ✅ Success
- Payload:
```json
{
  "subChargeIds": [],
  "chargeStatus": "PENDING"
}
```

#### Test 15
- Status: ✅ Success
- Payload:
```json
{
  "subChargeIds": [],
  "chargeStatus": "DISPATCHED"
}
```

#### Test 16
- Status: ✅ Success
- Payload:
```json
{
  "subChargeIds": [],
  "chargeStatus": "PULLCONTAINER_ARRIVED"
}
```

#### Test 17
- Status: ✅ Success
- Payload:
```json
{
  "subChargeIds": [],
  "chargeStatus": "PULLCONTAINER_DEPARTED"
}
```

#### Test 18
- Status: ✅ Success
- Payload:
```json
{
  "subChargeIds": [],
  "chargeStatus": "DELIVERLOAD_ARRIVED"
}
```

#### Test 19
- Status: ✅ Success
- Payload:
```json
{
  "subChargeIds": [],
  "chargeStatus": "DELIVERLOAD_DEPARTED"
}
```

### Role: fleetmanager
- Success: 19
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "AVAILABLE"
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "PENDING"
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "DISPATCHED"
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "PULLCONTAINER_ARRIVED"
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "PULLCONTAINER_DEPARTED"
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "DELIVERLOAD_ARRIVED"
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "DELIVERLOAD_DEPARTED"
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "DROPCONTAINER_ARRIVED"
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "DROPCONTAINER_DEPARTED"
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "chargeStatus": "HOOKCONTAINER_ARRIVED"
}
```

#### Test 12
- Status: ✅ Success
- Payload:
```json
{
  "subChargeIds": []
}
```

#### Test 13
- Status: ✅ Success
- Payload:
```json
{
  "subChargeIds": [],
  "chargeStatus": "AVAILABLE"
}
```

#### Test 14
- Status: ✅ Success
- Payload:
```json
{
  "subChargeIds": [],
  "chargeStatus": "PENDING"
}
```

#### Test 15
- Status: ✅ Success
- Payload:
```json
{
  "subChargeIds": [],
  "chargeStatus": "DISPATCHED"
}
```

#### Test 16
- Status: ✅ Success
- Payload:
```json
{
  "subChargeIds": [],
  "chargeStatus": "PULLCONTAINER_ARRIVED"
}
```

#### Test 17
- Status: ✅ Success
- Payload:
```json
{
  "subChargeIds": [],
  "chargeStatus": "PULLCONTAINER_DEPARTED"
}
```

#### Test 18
- Status: ✅ Success
- Payload:
```json
{
  "subChargeIds": [],
  "chargeStatus": "DELIVERLOAD_ARRIVED"
}
```

#### Test 19
- Status: ✅ Success
- Payload:
```json
{
  "subChargeIds": [],
  "chargeStatus": "DELIVERLOAD_DEPARTED"
}
```

---

## Route: /tms/getStreetTurnLoadCounts

### Role: admin
- Success: 0
- Failures: 3

#### Test 1
- Status: ❌ Failed
- Payload:
```json
{}
```
- Differences:
  - Value mismatch at root: "MongoServerError: $in needs an array" vs "Request failed with status code 400"

#### Test 2
- Status: ❌ Failed
- Payload:
```json
{
  "deliveryFrom": null
}
```
- Differences:
  - Value mismatch at root: "MongoServerError: $in needs an array" vs "Request failed with status code 400"

#### Test 3
- Status: ❌ Failed
- Payload:
```json
{
  "pickUpTo": null
}
```
- Differences:
  - Value mismatch at root: "MongoServerError: $in needs an array" vs "Request failed with status code 400"

### Role: carrier
- Success: 0
- Failures: 3

#### Test 1
- Status: ❌ Failed
- Payload:
```json
{}
```
- Differences:
  - Value mismatch at root: "MongoServerError: $in needs an array" vs "Request failed with status code 400"

#### Test 2
- Status: ❌ Failed
- Payload:
```json
{
  "deliveryFrom": null
}
```
- Differences:
  - Value mismatch at root: "MongoServerError: $in needs an array" vs "Request failed with status code 400"

#### Test 3
- Status: ❌ Failed
- Payload:
```json
{
  "pickUpTo": null
}
```
- Differences:
  - Value mismatch at root: "MongoServerError: $in needs an array" vs "Request failed with status code 400"

### Role: fleetmanager
- Success: 0
- Failures: 3

#### Test 1
- Status: ❌ Failed
- Payload:
```json
{}
```
- Differences:
  - Value mismatch at root: "MongoServerError: $in needs an array" vs "Request failed with status code 400"

#### Test 2
- Status: ❌ Failed
- Payload:
```json
{
  "deliveryFrom": null
}
```
- Differences:
  - Value mismatch at root: "MongoServerError: $in needs an array" vs "Request failed with status code 400"

#### Test 3
- Status: ❌ Failed
- Payload:
```json
{
  "pickUpTo": null
}
```
- Differences:
  - Value mismatch at root: "MongoServerError: $in needs an array" vs "Request failed with status code 400"

---

## Route: /admin/getContainerSize

### Role: admin
- Success: 11
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "searchTerm": null
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0,
  "searchTerm": null
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1,
  "searchTerm": null
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10,
  "searchTerm": null
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "searchTerm": null
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "skip": 0
}
```

### Role: carrier
- Success: 11
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "searchTerm": null
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0,
  "searchTerm": null
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1,
  "searchTerm": null
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10,
  "searchTerm": null
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "searchTerm": null
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "skip": 0
}
```

### Role: fleetmanager
- Success: 11
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "searchTerm": null
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0,
  "searchTerm": null
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1,
  "searchTerm": null
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10,
  "searchTerm": null
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "searchTerm": null
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "skip": 0
}
```

### Role: customer
- Success: 11
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "searchTerm": null
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0,
  "searchTerm": null
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1,
  "searchTerm": null
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10,
  "searchTerm": null
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "searchTerm": null
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "skip": 0
}
```

---

## Route: /user/getUserDispatcherSorting

### Role: admin
- Success: 1
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

### Role: carrier
- Success: 1
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

### Role: fleetmanager
- Success: 1
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

### Role: driver
- Success: 1
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

### Role: customer
- Success: 1
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

---

## Route: /carrier/getTMSContainerOwner

### Role: carrier
- Success: 11
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "searchTerm": null
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0,
  "searchTerm": null
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1,
  "searchTerm": null
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10,
  "searchTerm": null
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "searchTerm": null
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "skip": 0
}
```

### Role: admin
- Success: 11
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "searchTerm": null
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0,
  "searchTerm": null
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1,
  "searchTerm": null
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10,
  "searchTerm": null
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "searchTerm": null
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "skip": 0
}
```

### Role: driver
- Success: 11
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "searchTerm": null
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0,
  "searchTerm": null
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1,
  "searchTerm": null
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10,
  "searchTerm": null
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "searchTerm": null
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "skip": 0
}
```

### Role: fleetmanager
- Success: 11
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "searchTerm": null
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0,
  "searchTerm": null
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1,
  "searchTerm": null
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10,
  "searchTerm": null
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "searchTerm": null
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "skip": 0
}
```

---

## Route: /admin/getContainerType

### Role: admin
- Success: 11
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "searchTerm": null
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0,
  "searchTerm": null
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1,
  "searchTerm": null
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10,
  "searchTerm": null
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "searchTerm": null
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "skip": 0
}
```

### Role: carrier
- Success: 11
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "searchTerm": null
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0,
  "searchTerm": null
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1,
  "searchTerm": null
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10,
  "searchTerm": null
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "searchTerm": null
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "skip": 0
}
```

### Role: fleetmanager
- Success: 11
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "searchTerm": null
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "skip": 0,
  "searchTerm": null
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "skip": 1,
  "searchTerm": null
}
```

#### Test 7
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10
}
```

#### Test 8
- Status: ✅ Success
- Payload:
```json
{
  "skip": 10,
  "searchTerm": null
}
```

#### Test 9
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0
}
```

#### Test 10
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "searchTerm": null
}
```

#### Test 11
- Status: ✅ Success
- Payload:
```json
{
  "limit": 0,
  "skip": 0
}
```

---

## Route: /user/getUserItinerarySorting

### Role: admin
- Success: 1
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

### Role: carrier
- Success: 1
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

### Role: fleetmanager
- Success: 1
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

### Role: driver
- Success: 1
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

### Role: customer
- Success: 1
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{}
```

---

## Route: /admin/removeChassisType

### Role: admin
- Success: 6
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{
  "id": "67ad97ad4b3bd79605e1be07"
}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "id": "67ad97ad4b3bd79605e1be07",
  "isActive": true
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "id": "67ad97ad4b3bd79605e1be07",
  "isActive": false
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "id": "67ad97ad4b3bd79605e1be07",
  "label": "Extendable"
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "id": "67ad97ad4b3bd79605e1be07",
  "label": "Extendable",
  "isActive": true
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "id": "67ad97ad4b3bd79605e1be07",
  "label": "Extendable",
  "isActive": false
}
```

### Role: carrier
- Success: 6
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{
  "id": "67ad97ad4b3bd79605e1be07"
}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "id": "67ad97ad4b3bd79605e1be07",
  "isActive": true
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "id": "67ad97ad4b3bd79605e1be07",
  "isActive": false
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "id": "67ad97ad4b3bd79605e1be07",
  "label": "Extendable"
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "id": "67ad97ad4b3bd79605e1be07",
  "label": "Extendable",
  "isActive": true
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "id": "67ad97ad4b3bd79605e1be07",
  "label": "Extendable",
  "isActive": false
}
```

### Role: fleetmanager
- Success: 6
- Failures: 0

#### Test 1
- Status: ✅ Success
- Payload:
```json
{
  "id": "67ad97ad4b3bd79605e1be07"
}
```

#### Test 2
- Status: ✅ Success
- Payload:
```json
{
  "id": "67ad97ad4b3bd79605e1be07",
  "isActive": true
}
```

#### Test 3
- Status: ✅ Success
- Payload:
```json
{
  "id": "67ad97ad4b3bd79605e1be07",
  "isActive": false
}
```

#### Test 4
- Status: ✅ Success
- Payload:
```json
{
  "id": "67ad97ad4b3bd79605e1be07",
  "label": "Extendable"
}
```

#### Test 5
- Status: ✅ Success
- Payload:
```json
{
  "id": "67ad97ad4b3bd79605e1be07",
  "label": "Extendable",
  "isActive": true
}
```

#### Test 6
- Status: ✅ Success
- Payload:
```json
{
  "id": "67ad97ad4b3bd79605e1be07",
  "label": "Extendable",
  "isActive": false
}
```

---

