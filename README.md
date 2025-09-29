# Description

API for events and activities at Paris.

<br/>

# API Docs

## Get activities

Call `GET /activities` to get all activities

All below queries can be used simultaneousely

### Sorting

Sort using `GET /activities?sort=title&sort_dir=asc`
Sort fields: id, title, url, description, start_date, end_date, image and price.
Sort directions: asc, desc.

### Pagination

Paginate using `GET /activities?page=1&pageSize=12`

### Search by title

Search using `GET /activities?title=run`

### Search by date

Search using `GET /activities?start_from=2025-03-01T00:00:00Z&start_to=2025-03-31T23:59:59Z&end_from=2025-03-01T00:00:00Z&end_to=2025-03-31T23:59:59Z`

### Select field

You can select which fields to return using `GET /activities?fields=title,price`
The id is always returned.

## Get nearest activities

You can get the nearest activities using `GET /activities/nearest/:long/:lat/:count`
The endpoint returns the closest activities to the location specified. It returns the number of activities specified in `count`.

## Create activity

You can create an activity using `POST /activities` with a body.
The id is auto created.
All fields are optional.

## Edit activity

You can update an activity using `PUT /activity/:id` with a body.
The id must be replaced by the activity id, and the body contains the activity's to be edited fields.

## Delete activity

You can delete an activity using `DELETE /activity/:id`
The id must be replaced by the activity id.
<br/>
<br/>
<br/>
<br/>

# Local User Docs

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```
