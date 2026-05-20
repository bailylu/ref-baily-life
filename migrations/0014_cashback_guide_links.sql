UPDATE sites
SET name = 'TCB返利网站',
    tutorial_url = '/topcashback-guide',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 1;

UPDATE sites
SET tutorial_url = '/rakuten-guide',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 2;
