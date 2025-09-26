import pandas as pd


class DataFrameGrouper:
    VALID_AGG_FUNCTIONS = {'sum', 'mean', 'max', 'min', 'count'}

    def __init__(self, columns_config, dataframe: pd.DataFrame):
        self.columns_config = columns_config.filter(isaddoncolumn=False)
        self.df = dataframe

    def group_and_aggregate(self):
        groupby_cols = []
        agg_dict = {}

        for config in self.columns_config:
            col = config.columnname
            agg_type = config.aggcol

            if not agg_type or str(agg_type).strip() == '':
                groupby_cols.append(col)
            else:
                aggs = [
                    fn.strip().lower()
                    for fn in agg_type.split(',')
                    if fn.strip().lower() in self.VALID_AGG_FUNCTIONS
                ]

                if not aggs:
                    raise ValueError(
                        f"Invalid or unsupported aggregation for column '{col}': {agg_type}")
                if len(aggs) > 1:
                    raise ValueError(
                        f"Only one aggregation function allowed per column to preserve column name: {col}")
                agg_dict[col] = aggs[0]

        if not agg_dict:
            return self.df
        if not groupby_cols:
            raise ValueError("At least one group by column must be specified.")

        grouped_df = self.df.groupby(groupby_cols).agg(agg_dict).reset_index()
        return grouped_df
