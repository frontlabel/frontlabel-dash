# Architecture
- Favorites uses separate personal-list and shared-snapshot tables with hashed capability tokens; public handlers verify the token, active shop app and storefront origin to isolate private lists.
- Serialize the Favorites widget through widget-scripts.server.ts into the universal shop loader; this keeps installation shared by all shop apps.
